// Builds photos-raw/hero.jpg from one Unsplash photo: crops out the roof and widens the plain siding so the headline window has a wall to sit on.
// Run from the repo root before `npm run photos windows`:  node templates/windows/tools/hero.mjs
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'; import sharp from 'sharp';
const dir = 'templates/windows/photos-raw', src = `${dir}/hero-original.jpg`; mkdirSync(dir, { recursive: true });
if (!existsSync(src)) writeFileSync(src, Buffer.from(await (await fetch('https://images.unsplash.com/photo-1469730268873-dc89e712948a?w=2400&q=88&fm=jpg')).arrayBuffer()));
const W = 2400, s = W / 1100, px = (n) => Math.round(n * s);
const img = await sharp(src).resize(W).toBuffer(), H = (await sharp(img).metadata()).height;
// board spacing, found from the brightness of one clean column
const x0 = px(500), col = await sharp(img).extract({ left: x0, top: 0, width: 40, height: H }).resize(1, H, { fit: 'fill' }).greyscale().raw().toBuffer();
const a = px(480), b = H - px(12); let best = 0, period = 42;
for (let p = px(16); p <= px(23); p++) { let e = 0, n = 0; for (let y = a; y + 3 * p < b; y++) { e -= Math.abs(col[y] - col[y + 3 * p]); n++; } if (e / n > best || best === 0) { best = e / n; period = p; } }
const top = px(152), cutB = H - px(6), extra = period * 6, h = cutB - top;
const wall = await sharp(img).extract({ left: 0, top, width: W, height: h }).toBuffer();
const strip = await sharp(img).extract({ left: 0, top: cutB - extra, width: W, height: extra }).toBuffer();
const tall = await sharp({ create: { width: W, height: h + extra, channels: 3, background: '#fff' } }).composite([{ input: wall, left: 0, top: 0 }, { input: strip, left: 0, top: h }]).jpeg({ quality: 95 }).toBuffer();
const right = px(627), plain = await sharp(tall).extract({ left: px(496), top: 0, width: px(120), height: h + extra }).resize(2150, h + extra, { fit: 'fill' }).toBuffer();
const win = await sharp(tall).extract({ left: right, top: 0, width: W - right, height: h + extra }).toBuffer();
await sharp({ create: { width: 2150 + W - right, height: h + extra, channels: 3, background: '#fff' } }).composite([{ input: plain, left: 0, top: 0 }, { input: win, left: 2150, top: 0 }]).jpeg({ quality: 90 }).toFile(`${dir}/hero.jpg`);
// Phones get their own crop, close in on the two windows.
await sharp(`${dir}/hero.jpg`).extract({ left: 1582, top: 90, width: 1600, height: 640 }).jpeg({ quality: 90 }).toFile(`${dir}/herophone.jpg`);
console.log({ period, size: [2150 + W - right, h + extra] });
