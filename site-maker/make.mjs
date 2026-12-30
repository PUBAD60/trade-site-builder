// The whole run for one lead: read, choose, build, check, publish. Used by the Site Maker page and from the command line:
// node site-maker/make.mjs "<google maps link>" [--website=url] [--trade=electrical] [--slug=name] [--days=0 for no countdown] [--no-publish]
import { ukAddress } from '../scripts/lead/uk.mjs';
import fs from 'node:fs'; import os from 'node:os';
import { execFile, spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { readMaps } from '../scripts/maps-read.mjs';
import { readWebsite } from '../scripts/website-read.mjs';
import { ROOT, SOURCES, CSV, slugify, displayName, digits, readCsv } from '../scripts/lead/util.mjs';
import { parseReviews } from '../scripts/lead/reviews.mjs';
import { makeBrief, guessTrade } from './brief.mjs';
import { SERVICES } from '../scripts/lead/services.mjs';
import { askClaude } from './claude.mjs';

import { sendLead } from './online/send.mjs'; import { details } from './details.mjs'; import * as keep from './private.mjs';
export const READY = () => ['electrical', 'hvac', 'landscaping', 'tree-service', 'roofing', 'pest-control', 'plumbing', 'windows'].filter((t) => fs.existsSync(`${ROOT}/scripts/lead/${t}.mjs`));
export const isMaps = (l) => /^https:\/\/((www\.|maps\.)?google\.[a-z.]{2,6}\/maps|maps\.google\.[a-z.]{2,6}\/|maps\.app\.goo\.gl\/|goo\.gl\/maps\/|share\.google\/)/i.test(l);
/** All lead previews share one Cloudflare project, so a new link needs no certificate wait. Cloudflare allows 28 letters for the name. */
export const PROJECT = 'dg-sites', linkName = (slug) => slug.slice(0, 28).replace(/-+$/, ''), linkFor = (slug) => `https://${linkName(slug)}.${PROJECT}.pages.dev`;
const kids = new Set(), stopAll = () => { for (const c of kids) c.kill(); kids.clear(); }; // one failed check ends the others
export const run = (label, args, ms, env = {}) => new Promise((ok, no) => {
  const c = spawn(process.execPath, args, { cwd: ROOT, env: { ...process.env, ...env }, windowsHide: true }); kids.add(c); let out = ''; const t = setTimeout(() => { c.kill(); no(new Error(`${label} took too long and was stopped.`)); }, ms);
  for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { out += d; }); c.on('error', no); c.on('close', (code) => { clearTimeout(t); kids.delete(c); code ? no(Object.assign(new Error(`${label} found a problem:\n${out.trim().split('\n').slice(-14).join('\n')}`), { out })) : ok(out); });
});

/** Google sometimes hides reviews and the count from logged-out visitors. Our leads list, read from the same listings, fills the gap. */
function fromList(l) {
  if (l.reviews.length && l.reviewCount) return ''; const tel = digits(l.phone); if (tel.length !== 10 || !fs.existsSync(CSV)) return '';
  const hits = readCsv(CSV).filter((r) => [r.phone, r.maps_phone].some((p) => digits(p) === tel)); if (hits.length !== 1 || hits[0].maps_verified !== 'ok' || slugify(displayName(hits[0].maps_name)) !== slugify(displayName(l.name))) return ''; const r = hits[0], day = r.maps_checked_at.slice(0, 10);
  if (!l.reviewCount) { l.reviewCount = r.maps_reviews; l.rating ||= r.maps_rating; } if (!l.reviews.length) l.reviews = parseReviews(r.maps_top3_reviews).map((v) => ({ name: v.name, rating: v.rating, when: v.age, text: v.text, read: day })); return day;
}
export async function make(o, say = () => {}) {
  const t0 = Date.now(), sec = () => Math.round((Date.now() - t0) / 1000), step = (id, state, note = '') => say({ id, state, note, at: sec() }), log = (id) => (m) => step(id, 'doing', m);
  if (!isMaps(o.maps ?? '')) throw new Error('Paste a Google Maps link of the business.');
  const tmp = `${ROOT}/qa-out/sm/run-${Date.now()}`; fs.mkdirSync(tmp, { recursive: true });
  step('read', 'doing', 'Opening the Google listing');
  const site = o.website ? readWebsite(o.website, tmp, log('read')) : null, listing = await readMaps(o.maps, tmp, log('read'));
  if (/permanently/i.test(listing.closed)) throw new Error('Google says this business is permanently closed.');
  const day = fromList(listing); if (day) log('read')(`Reviews taken from our leads list, read ${day}`);
  const website = site ? await site : listing.website ? await readWebsite(listing.website, tmp, log('read')) : null;
  // Two businesses can share a name. A website typed in by hand must show this business's phone number, or its town.
  if (o.website && website?.text) {
    const phone = (listing.phone ?? '').replace(/\D/g, '').slice(-10), town = ukAddress(listing.address)?.city ?? (listing.address ?? '').match(/([^,]+),\s*[A-Z]{2}\b/)?.[1]?.trim() ?? '';
    const same = (phone && website.phones.includes(phone)) || (town && website.places.toLowerCase().includes(town.toLowerCase()));
    if (!same) throw new Error(`That website may belong to another business. Google says ${listing.name}, ${town || 'no town'}, ${listing.phone || 'no phone'}, and the website shows neither that number nor that town. Check the link, or build without the website.`);
  }
  const trade = o.trade || guessTrade(listing.category, listing.name, website?.title); if (!trade) throw new Error(`I could not tell the trade from "${listing.category}". Pick it and press Build again.`);
  if (!(o.only ?? READY()).includes(trade)) throw new Error(`The ${trade} design is not ready for leads yet.`);
  const slug = o.slug || await keep.freeName(slugify(displayName(listing.name)), listing.phone, slugify(ukAddress(listing.address)?.city ?? (listing.address ?? '').match(/([^,]+),\s*[A-Z]{2}\b/)?.[1]?.trim() ?? '')), dir = `${ROOT}/templates/${slug}`, old = fs.existsSync(`${dir}/brief.json`) && JSON.parse(fs.readFileSync(`${dir}/brief.json`, 'utf8'));
  if (SOURCES.includes(slug) || (old && old.madeBy !== 'site-maker')) throw new Error(`There is already a hand-finished site for ${listing.name}. Nothing was changed.`);
  if (old && JSON.stringify(old.facts.phone.value).replace(/\D/g, '').slice(-9) !== listing.phone.replace(/\D/g, '').slice(-9)) throw new Error(`Another business called ${listing.name} is already here. Give this one its own link name.`);
  if (keep.PRIVATE) { await keep.known(slug, listing.phone); if (trade === 'landscaping') await keep.base(SOURCES.at(-1)); }
  step('read', 'done', `${listing.name}, ${listing.category}, ${listing.rating || 'no'} stars from ${listing.reviewCount || 0} reviews, ${listing.photos.length + (website?.photos.length ?? 0)} photos`);

  step('choose', 'doing', 'Claude is looking at the photos and reviews'); fs.mkdirSync(`${dir}/photos-raw`, { recursive: true });
  const extra = []; for (const [i, f] of (o.photos ?? []).entries()) { const n = `s${i + 1}.jpg`; fs.copyFileSync(f, `${dir}/photos-raw/${n}`); extra.push(n); }
  for (const f of fs.readdirSync(tmp)) if (/\.(jpg|png)$/.test(f)) fs.copyFileSync(`${tmp}/${f}`, `${dir}/photos-raw/${f}`);
  const brief = await makeBrief({ listing, website, extra, dir, slug, trade, log: log('choose') });
  step('choose', 'done', `${brief.photos.length} photos used, ${brief.services.filter((s) => s.confirmed).length} services confirmed, color ${brief.facts.brandColor.value || 'from the design'}`);

  // A link of its own. With days set it also carries the countdown and closes by itself.
  fs.writeFileSync(`${dir}/preview.json`, `${JSON.stringify({ project: PROJECT, branch: o.branch ?? linkName(slug), ...(o.days ? { ends: Date.parse(o.ends) ? o.ends : new Date(Date.now() + o.days * 864e5).toISOString(), then: 'https://designgrow.co/' } : {}) }, null, 2)}\n`);
  if (o.top) { brief.facts.headline = { value: o.top.title, source: 'the site as it was', confirmed: true }; brief.facts.intro = { ...brief.facts.headline, value: o.top.text }; if (trade === 'hvac') Object.assign(brief, { heroTitle: o.top.title, heroText: o.top.text }); if (brief.copy) Object.assign(brief.copy, { heroTitle: o.top.title, heroText: o.top.text }); fs.writeFileSync(`${dir}/brief.json`, `${JSON.stringify(brief, null, 2)}\n`); }
  return finish(slug, trade, o, step, sec, listing.name);
}

/** Keep the site's brief, logo and photos in the private GitHub repo. Only this site's folder is saved, and a failure never stops the link. */
let saving = Promise.resolve();
/** Waits until the finished site is saved to GitHub. */
export const settled = () => saving;
async function saveToGitHub(slug, why) {
  if (keep.PRIVATE) { try { await keep.save(slug); } catch (e) { console.error(`Not kept: ${e.message.split('\n')[0]}`); } return; }
  const git = (...a) => new Promise((ok, no) => execFile('git', a, { cwd: ROOT, timeout: 90000, windowsHide: true }, (e, out) => (e ? no(e) : ok(out.trim()))));
  try {
    if ((await git('branch', '--show-current')) !== 'site-maker') return;
    await git('add', '--', `templates/${slug}`); if (!(await git('status', '--porcelain', '--', `templates/${slug}`))) return;
    await git('commit', '-qm', `${why} ${slug}`, '--', `templates/${slug}`); await git('pull', '-q', '--rebase', '--autostash', 'origin', 'site-maker'); await git('push', '-q', 'origin', 'site-maker', 'site-maker:main');
  } catch (e) { console.error(`Not saved to GitHub: ${e.message.split('\n')[0]}`); }
}

/** What we know about a site. The first one, made before briefs existed, has only its folder. */
const about = (slug) => { const f = `${ROOT}/templates/${slug}/brief.json`; return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { trade: 'landscaping', ask: [], missing: [], facts: { name: { value: slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') } } }; };

/** Build, check, publish: the same for a new site and for every later change. Nothing is published before the checks pass. */
export async function finish(slug, trade, o, step, sec, name) {
  const dir = `${ROOT}/templates/${slug}`, brief = about(slug), T0 = JSON.parse(fs.readFileSync(`${dir}/preview.json`, 'utf8'));
  step('build', 'doing', 'Building the pages'); await run('The build', fs.existsSync(`${dir}/brief.json`) ? ['scripts/lead-site.mjs', slug] : ['scripts/site.mjs', 'build', slug], 180000); step('build', 'done', `${JSON.stringify(fs.readdirSync(`${dir}/dist`, { recursive: true }).filter((f) => String(f).endsWith('index.html')).length)} pages`);
  step('check', 'doing', 'Opening every page on phone and desktop'); const T = Date.now();
  const done = (n) => (r) => { step('check', 'doing', `${n}: fine (${Math.round((Date.now() - T) / 1000)}s)`); return r; };
  await Promise.all([run('The page check', ['scripts/qa.mjs', slug], 600000, { QA_JOBS: String(Math.min(16, Math.max(4, os.cpus().length))), QA_NOW: '1' }).then(done('pages and links')), run('The contrast check', ['scripts/contrast.mjs', slug], 600000).then(done('contrast')), run('The pictures', ['scripts/lead-shots.mjs', slug, '/'], 600000).then(done('pictures'))]).catch((e) => { stopAll(); throw e; });
  step('check', 'done', 'No problems found');
  let link = ''; if (o.publish !== false) { step('publish', 'doing', 'Uploading'); await run('Publishing', ['scripts/publish.mjs', slug, '--preview'], 180000); link = T0.project === PROJECT ? linkFor(slug) : `https://${T0.project}.pages.dev`; T0.online ??= new Date().toISOString(); fs.writeFileSync(`${dir}/preview.json`, `${JSON.stringify(T0, null, 2)}\n`); step('publish', 'done', link); saving = saveToGitHub(slug, 'Lead site:'); }
  const res = { slug, name: brief.facts.name.value || name, trade, link, seconds: sec(), ask: brief.ask, missing: brief.missing, ends: T0.ends ?? '', made: T0.online ?? new Date().toISOString(), fast: Boolean(link && T0.ends) }; // fast: its link opens and closes without a build
  fs.writeFileSync(`${ROOT}/qa-out/sm/${slug}.result.json`, JSON.stringify(res, null, 2)); if (link && !process.env.GITHUB_ACTIONS) sendLead(res).catch(() => {}); return res; // keeps the online list complete
}

export const mine = (slug) => { const dir = `${ROOT}/templates/${slug}`, brief = JSON.parse(fs.readFileSync(`${dir}/brief.json`, 'utf8')); if (brief.madeBy !== 'site-maker') throw new Error('This site was finished by hand. Change it in Claude Code.'); return { dir, brief }; };
fs.mkdirSync(`${ROOT}/qa-out/sm`, { recursive: true }); // a fresh cloud computer does not have it
export const clockwork = (say) => { const t0 = Date.now(), sec = () => Math.round((Date.now() - t0) / 1000); return { sec, step: (id, state, note = '') => say({ id, state, note, at: sec() }) }; };

/** "Change something": Claude turns the studio's sentence into edits of the business file, from a fixed list. What is not on the list is said back, not guessed. */
export async function change(slug, text, say, ends = '') {
  const { dir, brief } = mine(slug), { sec, step } = clockwork(say), keys = (SERVICES[brief.trade] ?? []).map((s) => s.key), str = { type: 'string' }; step('choose', 'doing', 'Claude is reading your change');
  const FACTS = ['name', 'phone', 'email', 'since', 'story', 'emergency', 'credentials', 'warranty', 'insurer', 'brandColor', ...(!['electrical', 'hvac'].includes(brief.trade) ? ['headline', 'intro'] : []), ...(brief.trade === 'hvac' ? ['slogan', 'heroText'] : [])];
  const one = (properties) => ({ type: 'array', items: { type: 'object', properties, required: Object.keys(properties), additionalProperties: false } });
  const schema = { type: 'object', additionalProperties: false, required: ['facts', 'hours', 'addServices', 'removeServices', 'addTowns', 'removePhotos', 'photoUse', 'cannot'], properties: { facts: one({ key: { type: 'string', enum: FACTS }, value: str }), hours: one({ days: str, time: str }), addServices: { type: 'array', items: { type: 'string', enum: keys } }, removeServices: { type: 'array', items: { type: 'string', enum: keys } }, addTowns: { type: 'array', items: str }, removePhotos: { type: 'array', items: str }, photoUse: one({ id: str, use: { type: 'string', enum: ['hero', 'about', 'area', 'visit', 'work', ...keys.map((k) => `service:${k}`)] } }), cannot: str } };
  const { answer: a } = await askClaude({ cwd: `${dir}/photos-raw`, schema, prompt: `Turn the owner's request into edits. Change only what is asked; leave every other list empty. value "" removes a fact. brandColor is six-digit hex. hours: the whole week again, like {"days":"Monday to Friday","time":"8am to 5pm"}, or empty when hours do not change. photoUse gives a photo one more place. cannot: in one plain sentence, any part these edits cannot do, else "".
<now>${JSON.stringify({ trade: brief.trade, facts: Object.fromEntries(Object.entries(brief.facts).map(([k, v]) => [k, v.value])), services: brief.services.map((s) => s.key), photos: brief.photos.map((p) => ({ id: p.id, shows: p.alt, use: p.use })), towns: brief.areas.map((t) => t.name) })}</now>
<request>${text.replace(/</g, '(')}</request>` });
  const src = 'told by the studio', F = (value) => ({ value, source: value ? src : '', confirmed: Boolean(value) });
  for (const { key, value } of a.facts) { if (key === 'heroText') brief.heroText = value; else brief.facts[key] = F(value); }
  if (a.hours.length) brief.facts.hours = F(a.hours);
  brief.services = brief.services.filter((s) => !a.removeServices.includes(s.key)); for (const key of a.addServices) { const at = brief.services.find((s) => s.key === key); if (at) Object.assign(at, { confirmed: true, source: src }); else brief.services.push({ key, name: SERVICES[brief.trade].find((s) => s.key === key).label, confirmed: true, source: src }); }
  for (const name of a.addTowns) if (!brief.areas.some((t) => t.name === name)) brief.areas.push({ name, zips: [], source: src, confirmed: true });
  brief.photos = brief.photos.filter((p) => !a.removePhotos.includes(p.id)); for (const { id, use } of a.photoUse) { const p = brief.photos.find((x) => x.id === id); if (!p) continue; if (use !== 'work') for (const x of brief.photos) x.use = x.use.filter((u) => u !== use); if (!p.use.includes(use)) p.use.push(use); }
  for (const p of brief.photos) if (!p.use.length) p.use = ['work'];
  brief.ask = brief.ask.filter((q) => !q.startsWith('do they offer: ') || brief.services.some((s) => !s.confirmed && q.endsWith(`: ${s.name}`)));
  const did = a.facts.length + a.hours.length + a.addServices.length + a.removeServices.length + a.addTowns.length + a.removePhotos.length + a.photoUse.length; if (!did) throw new Error(a.cannot || 'I did not find a change in that. Say it another way.');
  const pf = `${dir}/preview.json`, pv = JSON.parse(fs.readFileSync(pf, 'utf8')); if (pv.ends && Date.parse(ends)) { pv.ends = ends; fs.writeFileSync(pf, `${JSON.stringify(pv, null, 2)}\n`); } // the switch may have moved the closing time since the last build
  const back = fs.readFileSync(`${dir}/brief.json`); fs.writeFileSync(`${dir}/brief.json`, `${JSON.stringify(brief, null, 2)}\n`); step('choose', 'done', a.cannot ? `Done, except: ${a.cannot}` : 'Change understood');
  try { return { ...(await finish(slug, brief.trade, {}, step, sec, brief.facts.name.value)), note: a.cannot }; } catch (e) { fs.writeFileSync(`${dir}/brief.json`, back); throw e; } // a change that breaks the site is undone
}
/** Starts the countdown again (3 days), or takes it off (0). */
export async function refresh(slug, days, say, o = {}) {
  const dir = `${ROOT}/templates/${slug}`, file = `${dir}/preview.json`; if (!fs.existsSync(file)) throw new Error('This site was never put online.');
  const { sec, step } = clockwork(say), back = fs.readFileSync(file), t = JSON.parse(back); t.online ??= t.ends ? new Date(Date.parse(t.ends) - 3 * 864e5).toISOString() : undefined; delete t.ends; delete t.then; delete t.down;
  if (days) Object.assign(t, { ends: new Date(Date.now() + days * 864e5).toISOString(), then: 'https://designgrow.co/' }); fs.writeFileSync(file, `${JSON.stringify(t, null, 2)}\n`);
  try { const r = await finish(slug, about(slug).trade, o, step, sec, about(slug).facts.name.value); if (o.publish === false) fs.writeFileSync(file, back); return r; } catch (e) { fs.writeFileSync(file, back); throw e; } // still closed: the list must not say otherwise
}
export async function takeDown(slug, say) {
  const { dir, brief } = mine(slug), { sec, step } = clockwork(say); step('publish', 'doing', 'Taking the link offline'); await run('Taking it down', ['scripts/publish.mjs', slug, '--down'], 120000);
  const f = `${ROOT}/qa-out/sm/${slug}.result.json`, r = { slug, name: brief.facts.name.value, trade: brief.trade, link: linkFor(slug), ask: brief.ask, missing: brief.missing, ...(fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}), down: new Date().toISOString(), seconds: sec(), fast: false }, pf = `${dir}/preview.json`; fs.writeFileSync(pf, `${JSON.stringify({ ...JSON.parse(fs.readFileSync(pf, 'utf8')), down: r.down }, null, 2)}\n`); saving = saveToGitHub(slug, 'Closed:'); fs.writeFileSync(f, JSON.stringify(r, null, 2)); step('publish', 'done', 'Offline within a minute. The link then opens designgrow.co'); return r;
}
/** Every lead site made so far, newest first: the Site Maker's own results, plus the folders of sites that were made before it or by hand. No link means it was never put online. */
export const leads = () => {
  const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), sm = `${ROOT}/qa-out/sm`, all = new Map();
  for (const slug of fs.readdirSync(`${ROOT}/templates`)) {
    const dir = `${ROOT}/templates/${slug}`, has = (n) => fs.existsSync(`${dir}/${n}`), p = has('preview.json') ? read(`${dir}/preview.json`) : {}; if (slug.startsWith('_') || (!has('brief.json') && !p.project)) continue;
    const b = has('brief.json') ? read(`${dir}/brief.json`) : null, own = p.project && p.project !== PROJECT; // a hand-finished site has a project, and so a link, of its own
    all.set(slug, { slug, name: b?.facts.name.value ?? slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '), trade: b?.trade ?? 'landscaping', link: own ? `https://${p.project}.pages.dev` : p.online ? `https://${p.branch}.${PROJECT}.pages.dev` : '', ends: p.ends ?? '', made: p.online ? p.online : p.ends ? new Date(new Date(p.ends) - 3 * 864e5).toISOString() : b?.made ?? '', ask: b?.ask ?? [], missing: b?.missing ?? [], down: p.down ?? '', byHand: b?.madeBy !== 'site-maker', ...details(slug) });
  }
  for (const f of fs.existsSync(sm) ? fs.readdirSync(sm).filter((n) => n.endsWith('.result.json')) : []) { const r = read(`${sm}/${f}`); const t = all.get(r.slug), later = t?.ends > (r.ends ?? ''); all.set(r.slug, { ...t, ...r, name: t?.name ?? r.name, ...(later ? { ends: t.ends, made: t.made, down: t.down } : t?.down ? { down: t.down } : {}) }); } // built online since: the folder knows the newer countdown
  return [...all.values()].sort((a, b) => (b.made ?? '').localeCompare(a.made ?? ''));
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const opt = Object.fromEntries(process.argv.slice(3).map((a) => a.replace(/^--/, '').split(/=(.*)/s).slice(0, 2)).map(([k, v]) => [k, v ?? true]));
  try { const r = await make({ maps: process.argv[2], ...opt, days: Number(opt.days ?? 3), publish: !opt['no-publish'] }, (s) => console.log(`${String(s.at).padStart(4)}s ${s.id} ${s.state}: ${s.note}`)); console.log(JSON.stringify(r)); await saving; process.exit(0); } catch (e) { console.error(`STOP: ${e.message}`); process.exit(1); }
}
