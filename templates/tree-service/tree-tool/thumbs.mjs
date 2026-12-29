// Small square photos for the hero form tiles. Run from trade-templates: node templates/tree-service/tree-tool/thumbs.mjs
import sharp from 'sharp'; import { readFileSync } from 'node:fs';
const dir = 'templates/tree-service', cfg = readFileSync(`${dir}/site.config.ts`, 'utf8');
const picks = [...cfg.matchAll(/\{ job: '([a-z]+)', label: '[^']+', pic: '([a-z-]+)' \}/g)];
for (const [, job, pic] of picks) await sharp(`${dir}/photos-raw/${pic}.jpg`).rotate().resize(200, 200, { fit: 'cover', position: 'attention' }).webp({ quality: 70 }).toFile(`${dir}/public/photos/t-${job}-200.webp`);
console.log(picks.length, 'tile photos');
