// npm run photos <trade>
// Reads templates/<trade>/photos.json, downloads each free stock photo once, writes AVIF + WebP sizes and a manifest with credits.
// photos.json: { "hero": { "src": "https://images.unsplash.com/...", "page": "https://unsplash.com/photos/...", "author": "Name", "alt": "...", "ratio": "16:9", "focus": "centre", "max": 2000 } }
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import sharp from 'sharp';
const trade = process.argv[2], dir = `templates/${trade}`;
const list = JSON.parse(readFileSync(`${dir}/photos.json`, 'utf8'));
const raw = `${dir}/photos-raw`, out = `${dir}/public/photos`; mkdirSync(raw, { recursive: true }); mkdirSync(out, { recursive: true });
const OK = ['images.unsplash.com', 'images.pexels.com'];
const manifest = {}, bad = []; let bytes = 0;
const one = async ([id, p]) => {
  const u = new URL(p.src);
  if (!OK.includes(u.hostname)) throw new Error('only Unsplash and Pexels image hosts are allowed');
  if (!p.alt || !p.page) throw new Error('needs "alt" and "page"');
  const file = `${raw}/${id}.jpg`;
  if (!existsSync(file)) {
    if (u.hostname.includes('unsplash')) { u.searchParams.set('w', '2400'); u.searchParams.set('q', '85'); u.searchParams.set('fm', 'jpg'); }
    const r = await fetch(u); if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) throw new Error(`download failed (${r.status})`);
    writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  }
  const m = await sharp(file).rotate().metadata(); const W = m.autoOrient?.width ?? m.width, H = m.autoOrient?.height ?? m.height;
  const [a, b] = (p.ratio ?? `${W}:${H}`).split(':').map(Number);
  const full = Math.min(p.max ?? 1600, W, Math.floor(H * a / b));
  const widths = [...new Set([480, 800, 1200, 1600, 2000].filter((w) => w < full).concat(full))];
  for (const w of widths) for (const [ext, o] of [['avif', { quality: 50, effort: 4 }], ['webp', { quality: 74 }]]) {
    const i = await sharp(file).rotate().resize(w, Math.round(w * b / a), { fit: 'cover', position: p.focus ?? 'centre' }).toFormat(ext, o).toFile(`${out}/${id}-${w}.${ext}`); bytes += i.size;
  }
  const { dominant: d } = await sharp(file).resize(64).stats();
  manifest[id] = { alt: p.alt, width: full, height: Math.round(full * b / a), color: `rgb(${d.r} ${d.g} ${d.b})`, widths, page: p.page, author: p.author ?? '' };
};
const jobs = Object.entries(list);
while (jobs.length) await Promise.all(jobs.splice(0, 4).map((j) => one(j).catch((e) => bad.push(`${j[0]}: ${e.message}`))));
writeFileSync(`${dir}/src/photos.manifest.json`, JSON.stringify(manifest, null, 1));
console.log(`${Object.keys(manifest).length} photos, ${(bytes / 1e6).toFixed(1)} MB across all sizes`);
if (bad.length) { console.error('Failed:\n' + bad.join('\n')); process.exit(1); }
