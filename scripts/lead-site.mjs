// node scripts/lead-site.mjs <slug> [--no-build] [--check]
// Makes templates/<slug> from templates/<slug>/brief.json. The site folder is made again on every run: change brief.json, not the site.
// Kept between runs: brief.json, photos-raw/, logo files, and content/chat.ts once the chat-maker agent has written it.
import { EXTRAS } from './lead/home-extras.mjs';
import { createHash } from 'node:crypto';
import { withoutTwins } from './lead/same-photo.mjs';
import { ukPhone, ukWords } from './lead/uk.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import sharp from 'sharp';
import { ROOT, SOURCES, stop, walk, slugify, digits, fact } from './lead/util.mjs';
import { palette, checkPalette, contrast } from './lead/palette.mjs';
import { writeLogo, readLogo } from './lead/logo.mjs';
import { gate } from './lead/gate.mjs';

const t0 = Date.now(), args = process.argv.slice(2), slug = args.find((a) => !a.startsWith('--')), checkOnly = args.includes('--check');
if (!slug || !/^[a-z0-9-]+$/.test(slug)) stop('give the slug, for example: node scripts/lead-site.mjs green-yard-co');
if (SOURCES.includes(slug)) stop(`${slug} is a source template. This tool never writes to it.`);
const dir = `${ROOT}/templates/${slug}`, STARTER = '// STARTER made by lead-site.mjs. Take this line out once the file is written for this business, and it will be kept.';
if (!fs.existsSync(`${dir}/brief.json`)) stop(`no templates/${slug}/brief.json. Run lead-brief.mjs first.`);
/** The picture phones show under a texted link: the site's own top photo, cut to 1200 by 630. */
async function linkPicture(dir) {
  const home = fs.readFileSync(`${dir}/dist/index.html`, 'utf8'), ids = [...home.slice(Math.max(0, home.indexOf('<main'))).matchAll(/\/photos\/([\w-]+?)-\d+\.(?:webp|avif)/g)].map((m) => m[1].replace(/-tall$/, ''));
  const from = [...new Set([...ids, 'hero'])].flatMap((id) => ['1600', '1400', '1200', '800'].map((w) => `${dir}/dist/photos/${id}-${w}.webp`)).find((f) => fs.existsSync(f)); if (!from) return console.log('note: no top photo found for the link picture.');
  // Cut around the point the page itself keeps in view, else the middle.
  const spot = (brief.photos?.find((p) => p.own && p.use?.includes('hero'))?.focus ?? '').match(/(\d+)% (\d+)%/)?.slice(1).map(Number) ?? [50, 50], m = await sharp(from).metadata(), k = Math.max(1200 / m.width, 630 / m.height), W = Math.max(1200, Math.round(m.width * k)), H = Math.max(630, Math.round(m.height * k));
  await sharp(from).resize(W, H).extract({ left: Math.round((W - 1200) * spot[0] / 100), top: Math.round((H - 630) * spot[1] / 100), width: 1200, height: 630 }).jpeg({ quality: 80, mozjpeg: true }).toFile(`${dir}/dist/photos/link.jpg`);
  for (const f of fs.readdirSync(`${dir}/dist`, { recursive: true }).filter((f) => String(f).endsWith('.html'))) {
    const p = `${dir}/dist/${f}`, t = fs.readFileSync(p, 'utf8').replace(/<meta property="og:image"[^>]*>/g, ''); fs.writeFileSync(p, t.replace(/<meta property="og:url" content="(https:\/\/[^"\/]+)[^"]*">/, '$&<meta property="og:image" content="$1/photos/link.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'));
  }
}
const brief = JSON.parse(fs.readFileSync(`${dir}/brief.json`, 'utf8')), f = (k) => fact(brief, k);
for (const k of ['name', 'phone', 'city', 'region', 'state']) if (!f(k)) stop(`brief.json has no confirmed ${k}`);
const UK = f('country') === 'GB' ? ukPhone(f('phone')) : null;
if (!UK && digits(f('phone')).length !== 10) stop('the phone number in brief.json is not 10 digits');
if (f('logo') && !fs.existsSync(`${dir}/${f('logo')}`)) stop(`logo file not found: templates/${slug}/${f('logo')}`);

const ready = ['landscaping', 'electrical', 'hvac', 'tree-service', 'roofing', 'pest-control', 'plumbing', 'windows'].filter((t) => fs.existsSync(`${ROOT}/scripts/lead/${t}.mjs`));
if (!ready.includes(brief.trade)) stop(`no lead adapter for "${brief.trade}" yet. Ready: ${ready.join(', ')}. Write scripts/lead/${brief.trade}.mjs in the shape of electrical.mjs, and add its services to scripts/lead/services.mjs.`);
const adapter = (await import(`./lead/${brief.trade}.mjs`)).default, src = `${ROOT}/templates/${adapter.base}`;
const base = (await import(pathToFileURL(`${src}/site.config.ts`).href)).default;

// A joke, a meme or bad language in a review never goes on a business's site.
const odd = /\b(memes?|gay|sex\w*|porn|fuck\w*|shit\w*|bitch\w*|ass(hole)?|damn\w*|crap\w*|super mario|lmao)\b/i;
const reviews = brief.reviews.filter((r) => r.confirmed && r.text && r.name && r.source && !odd.test(r.text)).slice(0, 3);
const areas = brief.areas.filter((a) => a.confirmed).map((a) => ({ slug: slugify(a.name), name: a.name, zips: a.zips ?? [], ...(a.note ? { note: a.note } : {}) }));
const own = brief.photos.filter((p) => p.own === true), work = (await withoutTwins(own.filter((p) => (p.use ?? ['work']).includes('work')), (p) => `${dir}/${p.file}`)).map((p) => ({ id: `own_${slugify(p.id).replace(/-/g, '_')}`, file: p.file, alt: p.alt, title: p.title ?? '', by: p.by ?? '' }));
for (const p of brief.photos) { if (!p.alt) stop(`photo "${p.id}" has no alt text`); if (typeof p.own !== 'boolean') stop(`photo "${p.id}" must say own: true or own: false`); if (!fs.existsSync(`${dir}/${p.file}`)) stop(`photo file not found: templates/${slug}/${p.file}`); }

async function make() {
  // 1. A clean copy of the design as it is right now.
  const kept = fs.existsSync(`${dir}/content/chat.ts`) ? fs.readFileSync(`${dir}/content/chat.ts`, 'utf8') : '';
  for (const e of fs.readdirSync(dir)) if (!['brief.json', 'preview.json', '.gitignore', 'photos-raw', 'logo', 'node_modules'].includes(e) && e !== f('logo')) fs.rmSync(`${dir}/${e}`, { recursive: true, force: true });
  // Git keeps only what a person or Claude decided for this lead. The rest is made again by this script.
  fs.writeFileSync(`${dir}/.gitignore`, '/*\n!/.gitignore\n!/brief.json\n!/preview.json\n!/logo/\n!/photos-raw/\n!/content/\n/content/*\n!/content/chat.ts\n');
  for (const e of fs.readdirSync(src)) if (['src', 'content', 'public', 'astro.config.mjs'].includes(e)) fs.cpSync(`${src}/${e}`, `${dir}/${e}`, { recursive: true });
  fs.rmSync(`${dir}/content/chat.ts`, { force: true });

  const at = (p) => `${dir}/${p}`, read = (p) => fs.readFileSync(at(p), 'utf8'), write = (p, s) => { fs.mkdirSync(path.dirname(at(p)), { recursive: true }); fs.writeFileSync(at(p), s); };
  const man = JSON.parse(read('src/photos.manifest.json')), out = at('public/photos');
  const save = async (id, img, w, h, sizes, meta) => {
    const widths = [...new Set(sizes.filter((x) => x < w).concat(Math.min(w, sizes.at(-1))))], buf = await img.png({ compressionLevel: 1 }).toBuffer(), { dominant: d } = await sharp(buf).stats();
    // Making the sizes is the slowest part of a build, so the same picture is made once and kept by its content.
    const kept = `${ROOT}/qa-out/_leadcache/px-${createHash('sha1').update(buf).update(widths.join()).digest('hex').slice(0, 20)}`, files = widths.flatMap((x) => [[x, 'webp'], [x, 'avif']]);
    if (!fs.existsSync(`${kept}/done`)) { fs.mkdirSync(kept, { recursive: true }); await Promise.all(files.map(([x, e]) => { const r = sharp(buf).resize(x); return (e === 'webp' ? r.webp({ quality: 78 }) : r.avif({ quality: 54, effort: x > 1000 ? 1 : 2 })).toFile(`${kept}/${x}.${e}`); })); fs.writeFileSync(`${kept}/done`, ''); }
    for (const [x, e] of files) fs.copyFileSync(`${kept}/${x}.${e}`, `${out}/${id}-${x}.${e}`);
    man[id] = { width: w, height: h, color: `rgb(${d.r} ${d.g} ${d.b})`, widths, ...meta };
  };
  const heroPhoto = own.find((p) => p.use?.includes('hero')), heroOk = heroPhoto && (await sharp(at(heroPhoto.file)).metadata()).width >= 1500;
  if (heroPhoto && !heroOk) console.log(`note: ${heroPhoto.file} is too small for the top of the page, so the stock photo stays there.`);
  const ctx = {
    brief, base, f, dir, areas, reviews, work, ownHero: heroOk ? at(heroPhoto.file) : null, ownHeroAlt: heroPhoto?.alt,
    write, remove: (...ps) => ps.forEach((p) => fs.rmSync(at(p), { recursive: true, force: true })),
    overlay: (from, to) => fs.cpSync(`${ROOT}/scripts/lead/${from}`, at(to), { recursive: true }),
    /** Replaces text in a copied file. Stops when the text is not there, because then the template has changed and a claim may slip through. */
    sub(p, find, to, { optional = false } = {}) { const s = read(p), hit = typeof find === 'string' ? s.includes(find) : s.search(find) >= 0; if (!hit) { if (optional) return; throw new Error(`${adapter.base}/${p} has changed. This text is gone: ${String(find).slice(0, 110)}\nUpdate scripts/lead/${brief.trade}.mjs.`); } write(p, typeof find === 'string' ? s.split(find).join(to) : s.replace(find, () => to)); },
    resetPhotos() { fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true }); for (const k in man) delete man[k]; },
    stock(from, id) { const m = JSON.parse(fs.readFileSync(`${from}/src/photos.manifest.json`, 'utf8'))[id]; if (!m) throw new Error(`stock photo "${id}" is not in ${from}`); for (const w of m.widths) for (const e of ['avif', 'webp']) fs.copyFileSync(`${from}/public/photos/${id}-${w}.${e}`, `${out}/${id}-${w}.${e}`); man[id] = m; },
    /** A crop of a stock photo is kept in qa-out/_leadcache, because making the sizes is slow. */
    async crop(id, file, alt, ratio, position, max) {
      const own = Boolean(ctx.ownHero), cache = `${ROOT}/qa-out/_leadcache/${id}-${path.basename(file, path.extname(file))}-${ratio}-${max}`;
      if (!own && fs.existsSync(`${cache}/meta.json`)) { for (const x of fs.readdirSync(cache)) if (x !== 'meta.json') fs.copyFileSync(`${cache}/${x}`, `${out}/${x}`); man[id] = JSON.parse(fs.readFileSync(`${cache}/meta.json`, 'utf8')); return; }
      const m = await sharp(file).rotate().toBuffer({ resolveWithObject: true }), W = m.info.width, H = m.info.height, w = Math.min(max, W, Math.round(H * ratio)), h = Math.round(w / ratio);
      await save(id, sharp(m.data).resize(w, h, { fit: 'cover', position }), w, h, [400, 640, 960, 1504, 2200].filter((x) => x < max).concat(max), { alt, own });
      if (!own) { fs.mkdirSync(cache, { recursive: true }); for (const x of man[id].widths) for (const e of ['avif', 'webp']) fs.copyFileSync(`${out}/${id}-${x}.${e}`, `${cache}/${id}-${x}.${e}`); fs.writeFileSync(`${cache}/meta.json`, JSON.stringify(man[id])); }
    },
    /** Their own photo in place of a stock one, uncropped. */
    async photo(id, p, max) { const { data, info } = await sharp(at(p.file)).rotate().toBuffer({ resolveWithObject: true }), w = Math.min(info.width, max); await save(id, sharp(data).resize(w), w, Math.round((info.height * w) / info.width), [480, 800, 1200, 1600, 2400].filter((v) => v <= max), { alt: p.alt, own: true }); },
    tile: (name, file) => sharp(file).resize(200, 200, { fit: 'cover', position: 'attention' }).webp({ quality: 80 }).toFile(`${out}/${name}`),
  };

  // 2. Words, services, form and page changes for this trade.
  // A tall, thin logo is a smudge in the header: the name reads better. Decided before the design asks for the logo.
  const mark = f('logo') ? await readLogo(at(f('logo'))) : null; if (mark && mark.width / mark.height < 0.6) brief.facts.logo.value = '';
  const a = await adapter.build(ctx);

  // 3. Their own photos, for the work section only.
  for (const w of work) { const img = sharp(at(w.file)).rotate(), { data, info } = await img.toBuffer({ resolveWithObject: true }), W = Math.min(info.width, 1600); if (info.width < 480) console.log(`note: ${w.file} is only ${info.width} px wide and will look soft.`); await save(w.id, sharp(data).resize(W), W, Math.round((info.height * W) / info.width), [480, 800, 1200, 1600], { alt: w.alt, own: true }); }
  write('src/photos.manifest.json', JSON.stringify(man, null, 1));

  // 4. Logo and colors. The color comes from the brief, or else from the logo.
  const brand = { name: f('name'), short: f('name').replace(/\s*\([^)]*\)/g, '').trim() || f('name') }, logo = f('logo');
  let color = f('brandColor'); if (mark && !color) color = mark.color;
  const design = base.theme.colors, plain = !color && checkPalette({ ...design, accent: design.primary }).length ? palette(design.primary, design) : palette(color, design), colors = { ...plain, ...(brief.colors ?? {}) }, weak = checkPalette(color ? colors : { ...colors, accent: colors.primary }); if (weak.length) throw new Error(`palette fails: ${JSON.stringify(weak)}`);
  if (logo) { const L = await writeLogo(at(logo), at('public'), colors.dark); Object.assign(brand, { logo: '/logo.png', logoOnDark: '/logo-dark.png' }, L.square ? { favicon: '/favicon.png' } : {}, L.ratio < 1.7 ? { withName: true } : {}); } // a square or tall logo is too small to read in the header, so the name stands beside it

  // Long names have to fit beside the menu button on a phone. Logos, two reviews or three facts change a few grids.
  const long = brand.short.length, size = long > 26 ? 1.05 : long > 20 ? 1.15 : long > 15 ? 1.3 : 0;
  // The windows design has a panel in the accent color with dark words on it. A dark brand color needs light words there.
  const on = brief.trade !== 'windows' || contrast('#26343d', colors.accent) >= 4.5 ? '' : contrast('#101010', colors.accent) >= 4.5 ? '#101010' : '#ffffff';
  write('src/styles/lead.css', `/* Made by lead-site.mjs. Loaded last. */\n${on ? `.wf .hstack,.wf .hstack .h2,.wf .hstack .hp{color:${on}}.wf .hstack .hbtn,.wf .hstack .hbtn:hover{background:#fff;border-color:#fff;color:#101010}\n` : ''}.brand{min-width:0}${logo ? `.brand img{height:48px;max-width:190px}${brand.withName ? '.brand{gap:10px;white-space:normal}.brand img{height:44px;flex:none}.brand span{font-size:1.125rem;line-height:1.12;max-width:11em;overflow-wrap:anywhere}@media(max-width:760px){.brand span{font-size:1rem;max-width:44vw}}' : ''}` : `.brand span{overflow-wrap:anywhere}header .brand,footer .brand{white-space:normal}footer .brand{max-width:100%}${long > 26 ? '@media(min-width:761px) and (max-width:1280px){header .brand{font-size:1.05rem}header .brand span{max-width:11em}}' : ''}${size ? `.brand{white-space:normal;line-height:1.12}.brand span{max-width:15em}@media(max-width:760px){.brand{font-size:${size}rem;max-width:62vw}}` : ''}`}\n${typeof adapter.css === 'function' ? adapter.css(brief.services.length) : adapter.css ?? ''}\n${heroOk && heroPhoto.height ? `@media(min-width:1000px){.op-pic img{height:${heroPhoto.height}}}\n` : ''}`); // a taller top photo keeps a face or a sign clear of the quote card

  // 5. Pages that would be empty or untrue are left out, along with every link to them.
  const drop = [...(adapter.dropAlways ?? []), ...(work.length ? [] : [adapter.workRoute]), ...(areas.length > 1 ? [] : ['/areas/']), ...(f('rating') && f('reviewCount') ? [] : ['/reviews/'])];
  // What takes the place of a tag that goes. Code that was about to return the tag still needs a value; plain text needs nothing.
  const gap = (all, i, n) => { const a = all.slice(Math.max(0, i - 40), i), b = all.slice(i + n, i + n + 20); return /(=>|&&)\s*\(?$/.test(a) || (/\?\s*\(?$/.test(a) && /^\s*\)?\s*:/.test(b)) || (/:\s*\(?$/.test(a) && /^\s*\)?\s*\}/.test(b)) ? 'null' : ''; };
  for (const r of drop) { const p = `src/pages${r.slice(0, -1)}`; fs.rmSync(at(p), { recursive: true, force: true }); fs.rmSync(at(`${p}.astro`), { force: true }); }
  const note = 'Design preview made for {site.brand.name}. Not the official site. Forms here send nothing. Some photos are stock.'; let noted = false;
  for (const p of walk(dir).filter((x) => /^(src|content)\/.*\.(astro|ts)$/.test(x))) {
    const before = read(p); let s = before;
    for (const r of drop) {
      const e = r.replace(/\//g, '\\/');
      s = s.replace(new RegExp(`\\s*\\[(['"])[^'"\\]]+\\1,\\s*(['"])${e}\\2\\],?`, 'g'), '').replace(new RegExp(`<a\\b(?:(?!<\\/a>)[^])*?href=(?:"${e}"|'${e}'|\\{\`${e}[^\`]*\`\\})[^]*?<\\/a>`, 'g'), (m, ...r) => gap(r.at(-1), r.at(-2), m.length)).replace(new RegExp(` '${e}'(?!:),?`, 'g'), '');
      s = s.replace(new RegExp(` \\.\\.\\.[\\w.]+\\.map\\(\\([^)]*\\) => \`${e}[^\`]*\`\\),?`, 'g'), '');
    }
    if (areas.length < 2) s = s.replace(/<nav aria-label="Areas">[\s\S]*?<\/nav>/, '').replace(/<h2[^>]*>Areas<\/h2><ul>\{site\.areas[\s\S]*?<\/ul>/, '').replace(/\{site\.areas\.map\(\(a\) => <li><\/li>\)\}/g, '');
    if (!f('email')) s = s.replace(/<div><dt>Email<\/dt>[\s\S]*?<\/div>/g, '').replace(/Email (<a [^>]*mailto:[\s\S]*?<\/a>) or call/g, 'Call').replace(/<a\b[^<]*?mailto:[^<]*?>\{[^}]*\}<\/a>\.?/g, '').replace(/, email, or send/g, ' or send');
    if (!f('facebook')) s = s.replace(/<a href=\{site\.extra!\.facebook\}[\s\S]*?<\/a>/g, '');
    // The base's sample labels go, and its footer line becomes ours.
    if (p === adapter.layout) { const up = '../'.repeat(p.split('/').length - 2); s = s.replace(/^---\r?\n([\s\S]*?)\r?\n---/, (_, h) => `---\n${h.replace(/^(\s*interface |\s*const )/m, (m) => `import '${up}styles/lead.css';\n${m}`)}\n---`); const t = s.replace(/\{site\.demo && <p([^>]*)>[\s\S]*?<\/p>\}/, (_, at) => `<p${at}>${note}</p>`); noted = t !== s; s = t;
      // The countdown bar and visit alert. Nothing shows until preview-timer.mjs has made preview.json.
      // the yard base has a bar of its own; every lead uses the shared one, which also sends the visit alert.
      s = s.replace(/import PreviewBar from '\.\.\/components\/PreviewBar\.astro';/, '').replace(/[ \t]*<PreviewBar \/>\r?\n/, '');
      const bar = s.replace(/^(---\r?\n)/, `$1import PreviewBar from '@core/components/PreviewBar.astro';\n`).replace(/<header\b/, '<PreviewBar />\n    <header'); if (!bar.includes('<PreviewBar />')) throw new Error('no header found for the countdown bar'); s = bar; }
    s = s.replace(/\{site\.demo && <p[^>]*>This is a sample site, so nothing was really sent\.<\/p>\}/g, '<p>This is a design preview, so nothing was sent.</p>').replace(/\{site\.demo && <p class="(?:sample|note)"[^>]*>(?:<strong[^>]*>)?(?:These are|Sample|This is a)(?! text)[\s\S]*?<\/p>\}/g, '').replace(/\{site\.demo && <section[\s\S]*?<\/section>\}/g, '').replace(/Sample text\. A lawyer/g, 'Draft text. A lawyer');
    // the yard base had its own chat before the shared one.
    if (p === adapter.layout && /components\/Chat\.astro/.test(s) && fs.existsSync(at('src/components/Chat.astro'))) s = s.replace(/(['"])[^'"]*components\/Chat\.astro\1/, "'@core/components/Chat.astro'").replace(/<Chat \/>/, '<Chat site={site} />');
    // Tags this step has emptied go. Tags that were empty in the template stay: scripts fill them later.
    const base = `${src}/${p}`, kept = new Set((fs.existsSync(base) ? fs.readFileSync(base, 'utf8') : '').match(/<(p|li)\b[^>]*>\s*<\/\1>/g) ?? []);
    s = s.replace(/<(p|li)\b[^>]*>\s*<\/\1>/g, (m, _t, i, all) => (kept.has(m) ? m : gap(all, i, m.length)));
    if (s !== before) write(p, s);
  }
  if (!noted) throw new Error(`the sample line in the footer of ${adapter.layout} was not found, so the preview line could not be added`);
  fs.rmSync(at('src/components/Chat.astro'), { force: true });

  // 6. One data file holds everything the site says.
  const gone = (h) => drop.some((r) => h.startsWith(r)), { chat, extra, services, faq, quote, nav, estimator } = a;
  if (quote.endpoint) quote.endpoint = '';
  const list = (k) => [].concat(f(k) || []);
  // The copywriter's line for each service, when there is one.
  for (const v of services) { const line = brief.copy?.services?.[v.slug] ?? brief.copy?.services?.[v.job]; if (line && 'short' in v) v.short = line; const menu = brief.copy?.menu?.[v.slug] ?? brief.copy?.menu?.[v.job]; if (menu) v.menu = menu; }
  homeWords(brief.copy, read, write);
  // One short customer quote stands beside the facts under the hero; the others stay with the owner.
  const says = brief.about?.says ?? [], lead = says.length > 2 ? says.filter((x) => x.quote.length > 24 && x.quote.length < 131 && x.name && !odd.test(x.quote) && !/\b(ly?ing|lied|scam\w*|rip.?off|other (guy|compan\w+)|worst|terrible|awful)\b/i.test(x.quote)).sort((a, b) => a.quote.length - b.quote.length)[0] : undefined;
  const aboutUs = aboutBlock(lead ? { ...brief, about: { ...brief.about, says: says.filter((x) => x !== lead) } } : brief, f, work, reviews); if (aboutUs) putAbout();
  const oneJob = brief.copy?.story ? { ...brief.copy.story, photo: work.find((w) => w.by && w.by === brief.copy.story.name)?.id ?? '' } : null;
  // The yard design has a facts row of its own; every site uses the shared one.
  { const h = 'src/pages/index.astro', s = read(h), t = s.replace(/<section class="wrap facts"[\s\S]*?<\/section>/, '<InShort site={site} />'); if (t !== s) write(h, t.replace(/^---\r?\n/, (m) => `${m}import InShort from '@core/components/InShort.astro';\n`)); }
  if (brief.madeBy === 'site-maker' && aboutUs) personalOrder(Boolean(oneJob));
  // The address the site really gets, so the picture under a texted link can load.
  const pv = fs.existsSync(`${dir}/preview.json`) ? JSON.parse(fs.readFileSync(`${dir}/preview.json`, 'utf8')) : {}, address = pv.project ? `https://${pv.branch ? `${pv.branch}.` : ''}${pv.project}.pages.dev` : `https://trade-${slug}.pages.dev`;
  const data = {
    demo: true, url: address, trade: base.trade, schemaType: base.schemaType, brand,
    contact: { phone: f('phone'), tel: UK ? UK.tel : `+1${digits(f('phone'))}`, email: f('email'), street: f('street'), city: f('city'), region: f('region'), postal: f('postal'), hours: list('hours'), ...(f('emergency') ? { emergency: f('emergency') } : {}) },
    trust: { licences: list('licences'), insurer: f('insurer'), warranty: f('warranty'), memberships: [], ...(f('rating') && f('reviewCount') ? { proof: { rating: Number(f('rating')), count: Number(f('reviewCount')), source: 'Google', ...(f('since') ? { since: Number(f('since')) } : {}) } } : {}) },
    theme: { ...base.theme, colors, ...(brief.fonts ? { fonts: brief.fonts } : {}) },
    nav: nav.filter((n) => !gone(n.href)), cta: base.cta, services, areas, reviews: reviews.map((r) => ({ name: r.name, text: r.text, rating: r.rating, source: r.source, url: r.url || f('maps') })), faq, quote, ...(estimator ? { estimator } : {}),
    extra: { ...extra, ...(brief.madeBy === 'site-maker' && aboutUs ? EXTRAS[brief.trade] : {}), ...(aboutUs ? { aboutUs } : {}), ...(oneJob ? { oneJob } : {}), google: f('maps'), maps: f('maps'), facebook: f('facebook') },
  };
  if (brief.copy?.proof?.length) data.extra.proof = brief.copy.proof;
  data.extra.inShort = inShort(data, brief.copy ?? {}, reviews); if (lead) data.extra.inShortQuote = { quote: lead.quote, name: lead.name === lead.name.toLowerCase() ? lead.name.replace(/(^|\s)[a-z]/g, (c) => c.toUpperCase()) : lead.name };
  betterProof(data, brief.copy?.proof ?? [], services);
  delete data.extra.chat;
  write('lead.data.ts', `// Made by scripts/lead-site.mjs from brief.json. Do not edit: change brief.json and run it again.\nexport default ${JSON.stringify(data, null, 1)};\n`);
  write('site.config.ts', "import { defineSite } from '../../core/lib/config.ts';\nimport data from './lead.data.ts';\nimport { chat } from './content/chat.ts';\nexport default defineSite({ ...data, extra: { ...data.extra, chat } } as any);\n");
  // 7. Chat: keep the one written for this business, otherwise start from the trade's topics that are still true here.
  if (kept && !kept.startsWith(STARTER)) write('content/chat.ts', kept);
  else {
    const jobs = new Set((quote.steps.find((s) => s.id === 'job')?.options ?? []).map((o) => o.value)), b = chat ?? base.extra.chat ?? { topics: [] };
    const page = (h) => { const p = h.replace(/[?#].*$/, ''); return !gone(p) && !(p.startsWith('/services/') && p !== '/services/' && !services.some((s) => p === `/services/${s.slug}/`)); };
    const fine = (t) => (!t.job || jobs.has(t.job)) && (!t.link || page(t.link.href)) && !/\$\d|\bfree\b|warrant|insured|licens/i.test(t.answer ?? '') && (!t.faq || faq.some((q) => q.q.startsWith(t.faq))) && !(/\{hours\}/.test(t.answer ?? '') && !data.contact.hours.length) && !(/\{emergency\}/.test(t.answer ?? '') && !data.contact.emergency);
    const c = { ...(b.step ? { step: b.step } : {}), ...(b.quick ? { quick: b.quick.filter((q) => faq.some((x) => x.q === q)) } : {}), topics: b.topics.filter(fine), ...(b.urgent ? { urgent: b.urgent } : {}) };
    write('content/chat.ts', `${STARTER}\nimport type { ChatConfig } from '../../../core/lib/chat.ts';\nexport const chat: ChatConfig = ${JSON.stringify(c, null, 2)};\n`);
  }
  write('README.md', `# ${f('name')}: design preview\n\nMade by \`node scripts/lead-site.mjs ${slug}\` from \`brief.json\`. Change the brief and run it again; edits to the site files are lost.\nKept between runs: \`brief.json\`, \`photos-raw/\`, the logo file and \`content/chat.ts\` once it is written for this business.\n\nAsk the owner before launch:\n${[...brief.ask, ...brief.missing.map((m) => `missing: ${m}`)].map((m) => `- ${m}`).join('\n')}\n`);
  console.log(`Made templates/${slug} from ${adapter.base} in ${((Date.now() - t0) / 1000).toFixed(1)}s. Left out: ${drop.join(' ') || 'nothing'}. Color: ${color || 'template default'}. Work photos: ${work.length}.`);
}

/** We know a few of a lead's towns, never all. So a ZIP that is not on the list is an open question, not a no. */
/** The headings every trade shares are written for this business instead. Without a copywriter's line the standard heading stays. */
function homeWords(copy, read, write) {
  if (!copy) return;
  const p = 'src/pages/index.astro', put = (h, re, words) => words ? h.replace(re, (_m, a, z) => a + words.replace(/[{}<>]/g, '') + z) : h, H = (t) => new RegExp(`(<h2\\b[^>]*>)(?:${t})(<\\/h2>)`, 'g'); let h = read(p);
  h = put(h, H('What we do|What we fix|Services|Already know what it is\\?'), copy.servicesTitle);
  h = put(h, H('Our work|Jobs we have done\\.'), copy.workTitle);
  h = put(h, H('What people say|What customers say|What customers wrote on Google\\.|From people we have visited'), copy.reviewsTitle);
  if (copy.areaText) h = h.replace(/<AreaMap\b[^\n]*?\/?>(?=<|\s|$)/m, (t) => t.replace(/\stext=("[^"]*"|\{`[^`]*`\})/, '').replace('<AreaMap', `<AreaMap text=${JSON.stringify(copy.areaText.replace(/["{}<>\\]/g, ''))}`));
  write(p, h);
}
/** The facts right under the hero, the most personal first: what the business states or customers report in numbers, then jobs and strengths that name a person,
 *  a thing or a figure. Lines any company could say, opening hours and the address only come in when there is next to nothing else. */
function inShort(data, copy, reviews) {
  const found = []; (function walk(n) { if (!n || typeof n !== 'object') return; for (const [k, v] of Object.entries(n)) if (k === 'facts' && Array.isArray(v) && v.some((x) => x?.icon && x?.title)) found.push(...v); else walk(v); })(data.extra);
  const own = found.filter((x) => !/ on Google$/.test(x.title)), hard = own.filter((x) => /^(since|family|father|veteran|licen[sc]ed|insured)|\b(family|veteran|licen[sc]e|years)\b/i.test(`${x.title} ${x.text}`) && !/^based in/i.test(x.title)).map((x) => (/^ask to see/.test(x.text) ? { ...x, text: 'you can ask to see the papers' } : x));
  const f = data.trust.proof?.since; if (f && !hard.some((x) => `${x.title} ${x.text}`.includes(String(f)))) hard.push({ title: `Since ${f}`, text: `working in ${data.contact.city}` });
  const names = new Set(reviews.flatMap((r) => r.text.match(/(?<=[a-z,] )[A-Z][a-z]{2,}\b/g) ?? []).concat((copy.owner?.name ?? '').split(' ').slice(0, 1)).filter(Boolean));
  const plain = /^(tidy|clean|clear|neat|shows? up|arrives?|there when|on time|right on time|explains?|easy to|easy|honest|friendly|polite|reliable|careful|quick|fast|good|great|fair|questions|options|patient|respect|keeps? you|answers|responsive|punctual|works around|helpful|no upsell|no pressure|fussy|safe)/i;
  const score = (x) => { const s = `${x.title} ${x.text}`; return (/\d|\b(two|three|four|five|six|seven|eight|nine|ten|dozen|twice|half)\b/i.test(s) ? 2 : 0) + ((s.match(/\b[A-Z][a-z]{2,}\b/g) ?? []).some((w) => names.has(w)) ? 2 : 0) - (plain.test(x.title) ? 2 : 0); };
  const proof = (copy.proof ?? []).map((x, i) => ({ ...x, s: score(x), i })).sort((a, b) => b.s - a.s || a.i - b.i), good = proof.filter((x) => x.s >= 0), rest = proof.filter((x) => x.s < 0), out = [];
  const words = (x) => x.title.toLowerCase().match(/[a-z]{5,}/g) ?? [];
  const year = (x) => `${x.title} ${x.text}`.match(/\b(19|20)\d\d\b/)?.[0], add = (x) => { const y = year(x), s = `${x.title} ${x.text}`; if (out.some((o) => o.title.toLowerCase() === x.title.toLowerCase() || (!hard.includes(x) && words(x).some((v) => words(o).includes(v))) || (y && year(o) === y) || (/family/i.test(s) && /family[ -](owned|run|business)/i.test(`${o.title} ${o.text}`)))) return; out.push({ title: x.title, text: x.text[0].toUpperCase() + x.text.slice(1), ...(x.href ? { href: x.href } : {}), ...(x.by ? { by: x.by } : {}) }); };
  for (const x of [...hard, ...(copy.trust ?? []), ...good]) add(x);
  if (out.length < 4) for (const x of rest) if (out.length < 4) add(x);
  if (out.length < 2) for (const x of own.filter((o) => !hard.includes(o) && !/^house check$/i.test(o.title))) if (out.length < 2) add(x);
  return out.slice(0, 6);
}
/** The strip under the hero gives reasons to choose the business. The address and the phone number are elsewhere on the page, so they only fill a gap when nothing better is proven. */
function betterProof(node, proof, services) {
  if (!node || typeof node !== 'object') return;
  for (const [k, v] of Object.entries(node)) {
    if (k !== 'facts' || !Array.isArray(v) || !v.some((x) => x?.icon && x?.title)) { betterProof(v, proof, services); continue; }
    const weak = (x) => ['pin', 'phone', 'tool'].includes(x.icon) || (x.icon === 'paper' && /^Based in/.test(x.title)), strong = v.filter((x) => !weak(x)).map((x) => ({ ...x, text: /^ask to see/.test(x.text) ? 'you can ask to see the papers' : x.text }));
    const icons = ['shield', 'tool', 'calendar', 'text'], said = strong.map((x) => `${x.title} ${x.text}`.toLowerCase()).join(' '), add = proof.filter((x) => { const y = `${x.title} ${x.text}`.match(/\b(19|20)\d\d\b/); return !(y && said.includes(y[0])) && !(/licen|insured/i.test(`${x.title} ${x.text}`) && /licen/.test(said)) && !(/family/i.test(`${x.title} ${x.text}`) && /family/.test(said)); }).map((x, i) => ({ icon: icons[i % 4], title: x.title, text: x.text })), used = [...strong, ...add].slice(0, 4);
    node[k] = [...used, ...v.filter((x) => weak(x)).sort((a, b) => (a.icon === 'phone') - (b.icon === 'phone')).slice(0, Math.max(0, Math.min(v.length, 4) - used.length))];
  }
}
/** "About the business", just above the map: the facts we can prove and up to three things customers praise, in their words. */
function aboutBlock(brief, f, work, reviews) {
  const b = brief.about ?? {}, shown = reviews.map((r) => r.text), says = (b.says ?? []).filter((s) => !odd.test(s.quote)).filter((s, _i, all) => all.length < 3 || !shown.some((t) => t.includes(s.quote))), n = f('reviewCount'), city = f('city');
  if (!says.length && !f('story') && !n) return null;
  const photo = work.find((w) => brief.photos.some((p) => p.file === w.file && p.use?.includes('about'))) ?? work[1] ?? work[0];
  const own = { ...(brief.copy ?? {}) }, boss = own.owner; if (boss) { own.aboutTitle = boss.runs ? `Meet ${boss.name}, who runs the business` : `Meet ${boss.name}`; own.about = boss.text; }
  return { title: own.aboutTitle || `About ${f('name')}`, says, photo: photo?.id ?? '', credit: photo?.by ?? '', text: [
    `${b.runBy ? `${b.runBy} and the team are` : 'We are'} based in ${city}${f('since') ? ` and have been in business since ${f('since')}` : ''}.${n && f('rating') ? ` ${n} people have reviewed us on Google, and the average is ${f('rating')} out of 5.` : ''}`,
    ...(f('story') && f('story').length < 260 ? [f('story')] : []) ].slice(own.about?.length ? 9 : 0).concat(own.about?.length ? [...own.about, n && f('rating') ? `${n} people have reviewed us on Google, with an average of ${f('rating')} out of 5.` : ''].filter(Boolean) : []) };
}
function putAbout() {
  const p = `${dir}/src/pages/index.astro`, s = fs.readFileSync(p, 'utf8'), at = s.search(/<AreaMap\b/); if (at < 0) throw new Error('No map section on the home page, so there is no place for "About the business".');
  const cut = s.lastIndexOf('\n', at) + 1; fs.writeFileSync(p, s.slice(0, cut).replace(/^---\r?\n/, "---\nimport AboutUs from '@core/components/AboutUs.astro'; import aboutPhotos from '../photos.manifest.json';\n") + '  <AboutUs site={site} photos={aboutPhotos as any} />\n' + s.slice(cut));
}
/** The home page in the order the studio set for every trade: the top as it is, hard facts, 3D, our work, the owner, one job, what people hire us for, map, reviews, questions, form.
 *  Sections that would be true for any company in the trade are left out; the service, area and question pages still hold that advice. */
function personalOrder(story) {
  const p = `${dir}/src/pages/index.astro`, s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n'), head = s.match(/^---\n[\s\S]*?\n---\n/)[0], lines = s.slice(head.length).split('\n');
  const end = lines.findIndex((l) => /^<\/(Base|Layout|Page)>/.test(l)), starts = lines.map((l, i) => (i < end && /^ {0,2}(<[A-Za-z]|\{)/.test(l) && !/^<(Base|Layout|Page)\b/.test(l) ? i : -1)).filter((i) => i >= 0), blocks = [];
  if (end < 0 || !starts.length) throw new Error('The home page has another shape now. Update personalOrder in lead-site.mjs.');
  starts.forEach((a, k) => { const t = lines.slice(a, starts[k + 1] ?? end).join('\n').trimEnd(); if (/^\s*<(style|script)\b/.test(t) && blocks.length) blocks[blocks.length - 1] += `\n${t}`; else blocks.push(t); });
  const KIND = [['hero', /<Opening\b|class="hero"|<InShort\b/], ['why', /id="why"/], ['map', /<AreaMap\b/], ['about', /<AboutUs\b/], ['reviews', /<ReviewCards\b|<Reviews\b|<Quotes\b/], ['deep', /class="[^"]*\bdeep\b|<HouseCheck\b|<Explorer\b/], ['faq', /<Faq\b|<Ask\b|site\.faq/], ['form', /<Quote\b|<QuotePanel\b|<QuoteForm\b|<QuoteBlock\b|<Closing\b|<Close\b|class="wc"/], ['work', /\bwork\.(map|slice|length)|\bL\.work\b|\bpro\.slice|\bjobs\.(map|length)/], ['services', /site\.services\.map|\bbig\.map|\bhomes\.map|\bL\.groups|\bpests\.map/]];
  const by = Object.fromEntries(KIND.map(([k]) => [k, []])), left = [];
  for (const b of blocks) { const k = KIND.find(([, re]) => re.test(b))?.[0]; k ? by[k].push(b) : left.push(b); }
  for (const k of ['hero', 'deep', 'services', 'map', 'faq', 'form']) if (!by[k].length) throw new Error(`No "${k}" section found on the home page. Update personalOrder in lead-site.mjs.`);
  // Services as one grid of equal cells, how a job starts, and one useful section per trade (an earlier one where it earns its place).
  const svcTitle = by.services[0].match(/<h2[^>]*>([^<{]*)</)?.[1] || 'What we do', svcHref = brief.trade === 'windows' ? 'href(s)' : '`/services/${s.slug}/`';
  by.services = [`  <ServiceGrid site={site as any} title={${JSON.stringify(svcTitle)}} items={(site.services as any[]).map((s) => ({ name: s.name, text: s.short, key: s.slug, href: ${svcHref} }))} />`];
  by.ask = ['  <CallBand site={site as any} />']; by.steps = ['  <Steps site={site as any} />']; const keep = left.filter((b) => /Not sure what to ask for|Know this valve|<RoofDay\b/.test(b)); by.handy = keep.length ? keep : EXTRAS[brief.trade].handy ? ['  <Handy site={site as any} photos={aboutPhotos as any} />'] : [];
  by.story = story ? ['  <OneJob site={site} photos={aboutPhotos as any} />'] : [];
  // Every second section takes the design's soft background, counted up from the questions.
  const soft = { electrical: 'grey', hvac: 'fill', 'tree-service': 'white', roofing: 'sec-tint', 'pest-control': 'is-tint', plumbing: 'ice', landscaping: 'stone' }[brief.trade], middle = ['ask', 'services', 'about', 'why', 'work', 'story', 'steps', 'handy', 'map', 'reviews', 'faq'].filter((k) => by[k].length);
  const paint = (b, on) => { if (/<(AboutUs|OneJob)\b/.test(b)) return on ? b.replace(/<(AboutUs|OneJob)\b/, '<$1 alt') : b; let first = true; return b.replace(/ style="padding-top:0"/g, '').replace(/\bhs-t0 /g, '').replace(/<section class="([^"]*)"/g, (m, c) => { if (!soft || !first && !b.trimStart().startsWith('{')) return m; first = false; return `<section class="${c.split(' ').filter((x) => x !== soft).concat(on ? [soft] : []).join(' ')}"`; }); };
  middle.forEach((k, i) => { if (['ask', 'why', 'services', 'steps', 'handy'].includes(k)) return; /* has a dark background of its own */ const on = soft ? (middle.length - 1 - i) % 2 === 1 : k === 'story'; by[k] = by[k].map((b) => paint(b, on)); });
  const order = ['hero', 'deep', ...middle, 'form'], add = `import ServiceGrid from '@core/components/ServiceGrid.astro'; import Steps from '@core/components/Steps.astro'; import CallBand from '@core/components/CallBand.astro'; ${by.handy[0]?.includes('<Handy') ? "import Handy from '@core/components/Handy.astro'; " : ''}${story ? "import OneJob from '@core/components/OneJob.astro';" : ''}`;
  fs.writeFileSync(p, `${add ? head.replace('---\n', `---\n${add}\n`) : head}${lines.slice(0, starts[0]).join('\n')}\n${order.flatMap((k) => by[k]).join('\n\n')}\n${lines.slice(end).join('\n')}`);
  // Links elsewhere to a section that is no longer on the home page.
  if (!by.handy.join().includes('<RoofDay')) for (const x of walk(`${dir}/src`)) if (/\.astro$/.test(x)) { const q = `${dir}/src/${x}`, o = fs.readFileSync(q, 'utf8'), n = o.replace(/href="\/#roof-day"/g, 'href="/services/"'); if (n !== o) fs.writeFileSync(q, n); }
  console.log(`Home page: ${order.filter((k) => by[k].length).join(', ')}. Left out: ${left.filter((b) => !keep.includes(b)).map((b) => b.match(/<h2[^>]*>([^<]*)/)?.[1] ?? b.trim().slice(0, 40)).join(' | ') || 'nothing'}.`);
}
function knownTownsOnly() {
  const W = [[/That (ZIP|one) is outside (?:our|the) usual area\.?/g, 'That $1 is not on our list yet.'], [/That is outside our usual area\./g, 'That ZIP is not on our list yet.'], [/is outside our usual area\./g, 'is not on our list yet.'], [/for a (?:straight )?yes or no\b/g, 'and we will check our list']];
  for (const x of walk(`${dir}/src`)) { if (!/\.(astro|ts)$/.test(x)) continue; const q = `${dir}/src/${x}`, o = fs.readFileSync(q, 'utf8'); let n = o; for (const [a, b] of W) n = n.replace(a, b); if (n !== o) fs.writeFileSync(q, n); }
}

try {
  if (!checkOnly) await make();
  if (args.includes('--no-build')) process.exit(0);
  if (!checkOnly) knownTownsOnly();
  if (UK && !checkOnly) ukWords(dir);
  if (!checkOnly) { const t = Date.now(), r = spawnSync(process.execPath, ['scripts/site.mjs', 'build', slug], { cwd: ROOT, encoding: 'utf8' }); if (r.status) stop(`build failed\n${(r.stdout + r.stderr).split('\n').slice(-25).join('\n')}`); console.log(`Built in ${((Date.now() - t) / 1000).toFixed(1)}s.`); }
  if (!checkOnly) await linkPicture(dir);
  const site = (await import(`${pathToFileURL(`${dir}/lead.data.ts`).href}?${Date.now()}`)).default, g = gate({ dir, base, site, brief, adapter, reviews, work });
  if (g.bad.length) stop(`${g.bad.length} problems in the finished site. It is not ready to show.\n${g.bad.map((b) => `  ${b}`).join('\n')}`);
  console.log(`OK: ${g.pages} pages, none of the ${g.traces} base facts found. Total ${((Date.now() - t0) / 1000).toFixed(1)}s.\nNext: npm run qa ${slug}`);
} catch (e) { stop(e.message); }
