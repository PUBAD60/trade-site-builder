// For builders whose code or logs other people can see (SITE_PRIVATE=1). What belongs to a business never goes to GitHub: it is kept in the Site Maker,
// and only a caller with our key gets it back. The landscaping base is a real business's site, so it is fetched the same way when it is needed.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { ROOT } from '../scripts/lead/util.mjs';
export const PRIVATE = process.env.SITE_PRIVATE === '1', PIECE = 1.8e6;
const call = async (path, body, type = 'application/octet-stream') => {
  const url = `${process.env.SITE_APP_URL}/hook/${path}`, headers = { authorization: `Bearer ${process.env.SITE_APP_KEY}`, ...(body ? { 'content-type': type } : {}) };
  for (let i = 0; ; i++) try {
    const r = await fetch(url, { method: body ? 'POST' : 'GET', headers, body, signal: AbortSignal.timeout(40000) }); if (r.ok || r.status === 404) return r; throw Object.assign(new Error(`Site Maker answered ${r.status}`), { last: r.status < 500 });
  } catch (e) { if (i > 2 || e.last) throw e; await new Promise((r) => setTimeout(r, 1500 * (i + 1))); }
};
const json = (path, b) => call(path, JSON.stringify(b), 'application/json').then((r) => r.json());
/** Stops when another business already has this name, or a person finished that site by hand. */
export async function known(slug, phone) {
  const k = await json('known', { slug }), last = (p) => String(p ?? '').replace(/\D/g, '').slice(-9); if (!k.there) return;
  if (k.hand) throw new Error('There is already a hand-finished site for this business. Nothing was changed.');
  if (k.phone && last(k.phone) !== last(phone)) throw new Error('Another business with this name is already here. Give this one its own link name.');
}
/** The link name for a business. When another business already has it (links are cut to 28 letters), the town goes behind it, then the end of the phone number. */
export async function freeName(name, phone, town = '') {
  if (!PRIVATE) return name;
  const last = (p) => String(p ?? '').replace(/\D/g, '').slice(-9), add = (x) => `${name.slice(0, 27 - x.length).replace(/-+$/, '')}-${x}`;
  for (const n of [name, ...(town ? [add(town.slice(0, 14).replace(/-+$/, ''))] : []), add(last(phone).slice(-4))]) { const k = await json('known', { slug: n }); if (!k.there || k.hand || !k.phone || last(k.phone) === last(phone)) return n; }
  return name; // known() then stops the build and says why
}
/** Packs one folder of templates/ and gives it to the Site Maker in pieces. */
export async function store(name, files, cwd = ROOT) {
  const list = `${ROOT}/qa-out/pack-${name}.txt`, tgz = `${ROOT}/qa-out/pack-${name}.tgz`; fs.mkdirSync(`${ROOT}/qa-out`, { recursive: true }); fs.writeFileSync(list, files.join('\n'));
  execFileSync('tar', ['-czf', path.relative(cwd, tgz), '-T', path.relative(cwd, list)], { cwd, windowsHide: true }); const d = fs.readFileSync(tgz), n = Math.ceil(d.length / PIECE);
  for (let i = 0; i < n; i++) { const r = await call(`pack/${name}/${i}`, d.subarray(i * PIECE, (i + 1) * PIECE)); if (!r.ok) throw new Error('A piece did not arrive.'); }
  await json(`pack/${name}`, { n, bytes: d.length }); fs.rmSync(tgz); fs.rmSync(list); return d.length;
}
/** The files that the private repository would keep for a site, without the photos it does not use. */
export async function save(slug) {
  const brief = fs.readFileSync(`${ROOT}/templates/${slug}/brief.json`, 'utf8'), files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '--', `templates/${slug}`], { cwd: ROOT, encoding: 'utf8', windowsHide: true }).split('\n').filter(Boolean);
  const keep = files.filter((f) => !f.includes('/photos-raw/') || brief.includes(`"${f.split('/').pop()}"`) || brief.includes(`/${f.split('/').pop()}"`));
  // Google's photos are far larger than a page shows. Smaller copies let every site stay within the free storage.
  const sharp = (await import('sharp')).default, photos = JSON.parse(brief).photos ?? [];
  for (const f of keep.filter((x) => /\/photos-raw\/.*\.jpe?g$/i.test(x))) { const top = photos.some((p) => f.endsWith(`/${p.file}`) && p.use?.includes('hero')) ? 2200 : 1400, at = `${ROOT}/${f}`; try { const buf = fs.readFileSync(at), m = await sharp(buf).metadata(); if (m.width > top) { const small = await sharp(buf).rotate().resize(top).jpeg({ quality: 80, mozjpeg: true }).toBuffer(); if (small.length < buf.length) fs.writeFileSync(at, small); } } catch { /* kept as it is */ } }
  return store(slug, keep);
}
/** Brings a saved folder back. */
export async function load(name, what = 'This site') {
  const m = await call(`pack/${name}`); if (m.status === 404) throw new Error(`${what} is not kept online any more. Build it again from its Google Maps link.`); const { n } = await m.json(), parts = [];
  for (let i = 0; i < n; i++) { const r = await call(`pack/${name}/${i}`); if (!r.ok) throw new Error(`${what} did not arrive whole.`); parts.push(Buffer.from(await r.arrayBuffer())); }
  fs.mkdirSync(`${ROOT}/qa-out`, { recursive: true }); fs.writeFileSync(`${ROOT}/qa-out/in.tgz`, Buffer.concat(parts)); execFileSync('tar', ['-xzf', 'qa-out/in.tgz'], { cwd: ROOT, windowsHide: true }); fs.rmSync(`${ROOT}/qa-out/in.tgz`);
}
export const base = async (name) => { if (!fs.existsSync(`${ROOT}/templates/${name}/src`)) await load('_base', 'The landscaping base'); };
