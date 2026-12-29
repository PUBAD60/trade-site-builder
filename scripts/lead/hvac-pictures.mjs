// node scripts/lead/hvac-pictures.mjs <slug>   3D house pictures in the lead's own colors. Run after a build, then build again.
const slug = process.argv[2];
import { chromePath } from '../chrome.mjs';
import { chromium } from 'playwright'; import sharp from 'sharp'; import { createServer } from 'node:http'; import { mkdirSync, readFileSync } from 'node:fs';
const dist = `templates/${slug}/dist`, out = `templates/${slug}/photos-raw/house/p`, W = 1200, H = 960; mkdirSync(out, { recursive: true });
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', avif: 'image/avif', woff2: 'font/woff2', json: 'application/json' };
const srv = createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; try { const d = readFileSync(dist + u); r.writeHead(200, { 'content-type': T[u.split('.').pop()] ?? 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const b = await chromium.launch({ executablePath: chromePath });
const p = await b.newPage({ viewport: { width: 1400, height: 1000 }, reducedMotion: 'reduce' }); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`http://localhost:${srv.address().port}/`); await p.locator('[data-explorer] [data-scene]').scrollIntoViewIfNeeded(); await p.mouse.move(400, 400); await p.mouse.move(420, 400);
await p.waitForFunction(() => document.querySelector('[data-explorer] [data-scene]')?.house, null, { timeout: 60000 });
await p.addStyleTag({ content: `[data-explorer] .stage{position:fixed!important;inset:0 auto auto 0!important;width:${W}px!important;height:${H}px!important;aspect-ratio:auto!important;z-index:99;border-radius:0!important;margin:0!important}header{display:none!important}[data-explorer] .pins,[data-explorer] .season,[data-explorer] .turns,[data-explorer] .view img{visibility:hidden!important}` });
await p.waitForTimeout(500);
const pins = {}; let n = 0, bytes = 0;
// First the eight fallback pictures from the opening angle.
for (const s of ['ac-furnace', 'heat-pump', 'dual-fuel', 'ductless']) for (const season of ['summer', 'winter']) {
  await p.evaluate(([s, season]) => document.querySelector('[data-explorer] [data-scene]').house.set(s, season), [s, season]); await p.waitForTimeout(300);
  await sharp(await p.screenshot({ clip: { x: 0, y: 0, width: W, height: H } })).webp({ quality: 80 }).toFile(`templates/${slug}/photos-raw/house/${s}-${season}.webp`);
}
for (let a = 0; a < 3; a++) {
  await p.evaluate((a) => { const ex = document.querySelector('[data-explorer]'), l = ex.querySelector('[data-turn="-1"]'), r = ex.querySelector('[data-turn="1"]'); for (let i = 0; i < 4; i++) l.click(); for (let i = 0; i < a; i++) r.click(); }, a);
  for (const s of ['ac-furnace', 'heat-pump', 'dual-fuel', 'ductless']) for (const season of ['summer', 'winter']) {
    await p.evaluate(([s, season]) => document.querySelector('[data-explorer] [data-scene]').house.set(s, season), [s, season]); await p.waitForTimeout(300);
    pins[`${s}-${a}`] = await p.evaluate(() => document.querySelector('[data-explorer] [data-scene]').house.pins());
    const img = await p.screenshot({ clip: { x: 0, y: 0, width: W, height: H } });
    const f = await sharp(img).resize(1000).webp({ quality: 64 }).toFile(`${out}/${s}-${season}-${a}.webp`); n++; bytes += f.size;
  }
}
console.log(n, 'pictures, average', Math.round(bytes / n / 1024), 'KB'); await b.close(); process.exit(0);
