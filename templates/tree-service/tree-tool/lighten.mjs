// From the repo root, after `npm run photos tree-service`: node templates/tree-service/tree-tool/lighten.mjs
// Leaves are the hardest thing to compress. This re-encodes the phone sizes of the leafy photos until each fits its budget.
import { readFileSync, statSync } from 'node:fs'; import sharp from 'sharp';
const dir = 'templates/tree-service', list = JSON.parse(readFileSync(`${dir}/photos.json`, 'utf8')), budget = { 480: 26e3, 800: 56e3, 1200: 130e3 };
await Promise.all(Object.entries(list).map(async ([id, p]) => {
  const m = JSON.parse(readFileSync(`${dir}/src/photos.manifest.json`, 'utf8'))[id], src = sharp(`${dir}/photos-raw/${id}.jpg`).rotate();
  for (const w of m.widths) { const max = budget[w], file = `${dir}/public/photos/${id}-${w}.avif`; if (!max || statSync(file).size <= max) continue;
    for (const quality of [44, 38, 32, 28]) { const i = await src.clone().resize(w, Math.round((w * m.height) / m.width), { fit: 'cover', position: p.focus ?? 'centre' }).avif({ quality, effort: 6, chromaSubsampling: '4:2:0' }).toFile(file); if (i.size <= max || quality === 28) { console.log(id, w, quality, Math.round(i.size / 1024) + 'K'); break; } } }
}));
