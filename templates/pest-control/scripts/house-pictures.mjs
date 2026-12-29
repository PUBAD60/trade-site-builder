// Phone pictures of the house check: every room (and none) x treat off/on x 3 angles, from the live 3D. Run after a build:
// node templates/pest-control/scripts/house-pictures.mjs  -> public/house/p/<room>[-treat]-<angle>.webp + eyes.json
import { chromium } from 'playwright'; import { createServer } from 'node:http'; import { readFileSync, existsSync, statSync, mkdirSync, writeFileSync } from 'node:fs'; import sharp from 'sharp';
const root = 'templates/pest-control', dist = `${root}/dist`, out = `${root}/public/house/p`; mkdirSync(out, { recursive: true });
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', avif: 'image/avif', json: 'application/json', woff2: 'font/woff2' };
const srv = createServer((q, r) => { let u = dist + decodeURIComponent(q.url.split('?')[0]); if (existsSync(u) && statSync(u).isDirectory()) u += '/index.html'; try { const d = readFileSync(u); r.writeHead(200, { 'content-type': T[u.split('.').pop()] ?? 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const t0 = Date.now(), b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })).newPage();
await p.goto(`http://localhost:${srv.address().port}/?force3d`);
await p.addStyleTag({ content: '.ck-pic{width:760px!important;height:633px!important;aspect-ratio:auto!important;flex:none}.ck-spots{visibility:hidden}' });
await p.locator('#house').scrollIntoViewIfNeeded(); await p.evaluate(() => document.querySelector('[data-check]').house.load());
await p.waitForFunction(() => document.querySelector('[data-scene]').dataset.state === 'live', null, { timeout: 90000 }); await p.waitForTimeout(1200);
const rooms = [null, 'attic', 'bedroom', 'bathroom', 'kitchen', 'walls', 'living', 'garage', 'crawl', 'yard'], eyes = [], canvas = p.locator('[data-scene] canvas');
let n = 0, bytes = 0;
for (const [a, turn] of [[0, '-0.7'], [1, '0.7'], [2, '0.7']]) {
  await p.click(`[data-turn="${turn}"]`); await p.waitForTimeout(1500); eyes[a] = await p.evaluate(() => document.querySelector('[data-check]').house.eye());
  for (const t of [false, true]) for (const r of rooms) {
    await p.evaluate(([r, t]) => document.querySelector('[data-check]').house.set(r, t), [r, t]); await p.waitForTimeout(450);
    const shot = await canvas.screenshot(), img = await sharp(shot).resize(760).webp({ quality: 72 }).toBuffer();
    if (a === 1 && r === null) { // the still pictures shown before the 3D starts on a computer
      const base = `${root}/public/house/house${t ? '-treat' : ''}`;
      for (const w of [760, 1520]) { await sharp(shot).resize(w).webp({ quality: 80 }).toFile(`${base}-${w}.webp`); if (!t) await sharp(shot).resize(w).avif({ quality: 55 }).toFile(`${base}-${w}.avif`); }
    }
    writeFileSync(`${out}/${r ?? 'all'}${t ? '-treat' : ''}-${a}.webp`, img); n++; bytes += img.length;
  }
}
writeFileSync(`${out}/eyes.json`, JSON.stringify(eyes.map((e) => e.map((v) => +v.toFixed(4)))));
console.log(`${n} pictures ${(bytes / 1048576).toFixed(2)} MB, average ${Math.round(bytes / n / 1024)} KB in ${Math.round((Date.now() - t0) / 1000)} s; eyes ${JSON.stringify(eyes.map((e) => e.map((v) => +v.toFixed(2))))}`);
await b.close(); srv.close(); process.exit(0);
