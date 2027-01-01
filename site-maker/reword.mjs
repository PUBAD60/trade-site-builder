// Gives a finished lead site its personal parts (owner, one real job, hard facts, section words) without touching its top, photos, link or end date.
// Used by the online Site Maker (action "words"). Google and the business's own website are read again, because only the chosen reviews are kept.
import fs from 'node:fs'; import os from 'node:os'; import { join } from 'node:path';
import { readMaps } from '../scripts/maps-read.mjs'; import { readWebsite } from '../scripts/website-read.mjs'; import { SERVICES } from '../scripts/lead/services.mjs'; import { ROOT, SOURCES } from '../scripts/lead/util.mjs';
import { writeCopy } from './writer.mjs'; import * as keep from './private.mjs'; import { finish, mine, clockwork, make, linkFor, PROJECT } from './make.mjs';
const tryName = (slug) => `try-${slug}`.slice(0, 28).replace(/-+$/, ''), real = (slug) => new URL(linkFor(slug)).hostname.split('.')[0], plain = (h) => h.replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;|&#8217;/g, "'").replace(/&quot;|&#34;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
/** A site whose photos are no longer kept is made again from its Google page, under its own link and with the headline it has now. */
export async function remake(slug, maps, trade, say, ends = '', test = false) {
  const h = await fetch(linkFor(slug), { signal: AbortSignal.timeout(15000) }).then((r) => (r.ok ? r.text() : ''), () => ''), title = plain(h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? ''), text = plain(h.match(/<h1[\s\S]*?<\/h1>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? ''), ours = h.includes('Design preview made for');
  const r = await make({ maps, trade, slug, days: test ? 0 : 3, ends, ...(ours && title.length > 10 && text.length > 40 ? { top: { title, text } } : {}), ...(test ? { branch: tryName(slug), save: false } : {}) }, say);
  return test ? { ...r, link: `https://${tryName(slug)}.${PROJECT}.pages.dev` } : r;
}
const nine = (s) => String(s ?? '').replace(/\D/g, '').slice(-9);
export async function reword(slug, say, ends = '', test = false) {
  const { dir, brief } = mine(slug), { sec, step } = clockwork(say), log = (id) => (m) => step(id, 'doing', m), f = (k) => (brief.facts[k]?.confirmed === false ? '' : brief.facts[k]?.value ?? '');
  if (keep.PRIVATE && brief.trade === 'landscaping') await keep.base(SOURCES.at(-1)); // that design is not in the public copy
  const tmp = fs.mkdtempSync(join(os.tmpdir(), 'words-')); step('read', 'doing', 'Opening the Google listing again');
  const url = brief.website && !/facebook|instagram|yelp|google\./i.test(brief.website) ? brief.website : '';
  const [g, web] = await Promise.all([readMaps(f('maps'), tmp, log('read')).catch((e) => { log('read')(`Google did not open (${e.message.slice(0, 60)}), the kept reviews are used`); return null; }), url ? readWebsite(url, fs.mkdtempSync(join(os.tmpdir(), 'web-')), log('read')).catch(() => null) : null]);
  const same = g && nine(g.phone) === nine(f('phone')); if (g && !same) log('read')('Google showed another number, so its page was not used');
  const fresh = same ? g.reviews.filter((r) => r.rating === 5 && r.text.length > 40) : [], kept = brief.reviews.filter((r) => !fresh.some((x) => x.text.slice(0, 40) === r.text.slice(0, 40))), reviews = [...fresh, ...kept].slice(0, 14).map((r) => ({ name: r.name, text: r.text }));
  step('read', 'done', `${reviews.length} reviews${web?.text ? ' and their website' : ''}`); step('choose', 'doing', 'Writing the personal parts');
  const facts = Object.fromEntries(['since', 'credentials', 'slogan', 'story', 'sectors', 'emergency', 'rating', 'reviewCount', 'city', 'category'].map((k) => [k, f(k)]).filter(([, v]) => v)), keys = SERVICES[brief.trade] ?? [];
  const input = { cwd: tmp, trade: brief.trade, name: f('name'), city: f('city'), region: f('region'), uk: f('country') === 'GB', reviews, about: same ? g.about : '', website: web?.text ?? '', services: brief.services.map((s) => ({ key: s.key, label: s.name ?? keys.find((k) => k.key === s.key)?.label })), facts, log: log('choose') };
  const copy = (await writeCopy(input)) ?? (await writeCopy(input)); if (!copy) throw new Error('The writer did not answer twice. The site was left as it was.');
  // The top of the page stays: its headline and its line. The facts under it are written new.
  const old = brief.copy ?? {}, words = { ...copy }; for (const k of ['heroTitle', 'heroText']) if (old[k]?.length) words[k] = old[k]; else delete words[k]; if (!words.proof?.length && old.proof?.length) words.proof = old.proof;
  brief.copy = words; brief.about = { ...brief.about, ...(copy.owner ? { runBy: copy.owner.name.split(' ')[0] } : {}), ...(copy.praise.length ? { says: copy.praise } : {}) };
  fs.writeFileSync(`${dir}/brief.json`, `${JSON.stringify(brief, null, 2)}\n`); step('choose', 'done', [copy.owner && 'the owner', copy.story && 'one real job', copy.trust?.length && `${copy.trust.length} hard facts`].filter(Boolean).join(', ') || 'new words');
  const pf = `${dir}/preview.json`, pv = JSON.parse(fs.readFileSync(pf, 'utf8')); if (pv.ends && Date.parse(ends)) { pv.ends = ends; fs.writeFileSync(pf, `${JSON.stringify(pv, null, 2)}\n`); }
  // Kept files that still carry the settings of a test go back to the real link and its end date.
  if (!test && pv.project === PROJECT && pv.branch !== real(slug) && pv.branch === tryName(slug)) { pv.branch = real(slug); if (Date.parse(ends)) Object.assign(pv, { ends, then: 'https://designgrow.co/' }); fs.writeFileSync(pf, `${JSON.stringify(pv, null, 2)}\n`); }
  // A test goes to an address of its own, without a countdown, and is not kept. The real link stays as it is.
  if (test) { const { ends: _e, then: _t, ...rest } = pv, branch = tryName(slug); fs.writeFileSync(pf, JSON.stringify({ ...rest, branch }, null, 2)); return { ...(await finish(slug, brief.trade, { save: false }, step, sec, f('name'))), link: `https://${branch}.${pv.project}.pages.dev` }; }
  return finish(slug, brief.trade, {}, step, sec, f('name'));
}
