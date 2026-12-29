// Phone and tablet pictures of the 3D tree: every view (with and without the orange cuts), tall and wide, from three angles.
// Run from trade-templates after a build: node templates/tree-service/tree-tool/pictures.mjs [tall|wide]   then build again.
// Phones show these instead of starting WebGL: the live tree took 10.7 s and one 6.7 s task on a slowed phone.
import { chromium } from 'playwright'; import sharp from 'sharp'; import { createServer } from 'node:http'; import { mkdirSync, readFileSync } from 'node:fs';
const dist = 'templates/tree-service/dist', out = 'templates/tree-service/public/tree/p'; mkdirSync(out, { recursive: true });
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', avif: 'image/avif', woff2: 'font/woff2', json: 'application/json' };
const srv = createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; try { const d = readFileSync(dist + u); r.writeHead(200, { 'content-type': T[u.split('.').pop()] ?? 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }); let n = 0, bytes = 0;
for (const [size, W, H] of [['tall', 800, 960], ['wide', 1200, 800]].filter(([s]) => !process.argv[2] || s === process.argv[2])) {
  const p = await b.newPage({ viewport: { width: 1600, height: 1100 }, reducedMotion: 'no-preference' }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://localhost:${srv.address().port}/`);
  await p.addStyleTag({ content: `[data-tt] .tt-view{position:fixed!important;inset:0 auto auto 0!important;width:${W}px!important;height:${H}px!important;min-height:0!important;aspect-ratio:auto!important;max-height:none!important;z-index:99}header{display:none!important}.tt-turn{visibility:hidden!important}` });
  await p.evaluate(() => document.querySelector('[data-tt]').scrollIntoView());
  await p.waitForFunction(() => document.querySelector('[data-tt] [data-scene]')?.tree, null, { timeout: 90000 }); await p.waitForTimeout(800);
  const modes = JSON.parse(await p.locator('[data-tt]').getAttribute('data-modes'));
  for (let a = 0; a < 3; a++) {
    await p.evaluate((a) => { const t = document.querySelector('[data-tt]'), l = t.querySelector('[data-turn="-1"]'), r = t.querySelector('[data-turn="1"]'); for (let i = 0; i < 4; i++) l.click(); for (let i = 0; i < a; i++) r.click(); }, a);
    for (const m of modes) for (const c of m.cuts ? [false, true] : [false]) {
      await p.evaluate(([id, c]) => document.querySelector('[data-tt] [data-scene]').tree.set(id, c, true), [m.id, c]); await p.waitForTimeout(1000);
      const img = await p.screenshot({ clip: { x: 0, y: 0, width: W, height: H } });
      const f = await sharp(img).resize(size === 'tall' ? 640 : 1000).webp({ quality: 56 }).toFile(`${out}/${m.id}${c ? '-cuts' : ''}-${size}-${a}.webp`); n++; bytes += f.size;
    }
  }
  await p.close();
}
console.log(n, 'pictures, average', Math.round(bytes / n / 1024), 'KB'); await b.close(); process.exit(0);
