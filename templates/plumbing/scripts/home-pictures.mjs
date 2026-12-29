// Makes the phone pictures of the 3D house from the built site: every view at three angles, plus pins.json (where each fixture sits).
// Usage, from the repo root: build plumbing, node templates/plumbing/scripts/home-pictures.mjs, then build again.
import { chromium } from 'playwright'; import sharp from 'sharp'; import { createServer } from 'node:http'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const dist = 'templates/plumbing/dist', out = 'templates/plumbing/public/home3d', SIZE = 820, DPR = 1.6; mkdirSync(out, { recursive: true });
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', avif: 'image/avif', json: 'application/json', woff2: 'font/woff2' };
const srv = createServer((q, r) => { let u = q.url.split('?')[0]; if (u.endsWith('/')) u += 'index.html'; try { const d = readFileSync(dist + u); r.writeHead(200, { 'content-type': T[u.split('.').pop()] ?? 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--use-angle=d3d11', '--enable-gpu'] }), t0 = Date.now();
const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: DPR, reducedMotion: 'reduce' })).newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`http://localhost:${srv.address().port}/?force3d`); await p.addStyleTag({ content: `.hv .hv-stage{width:${SIZE}px!important;height:${SIZE}px!important;aspect-ratio:auto!important}.hv-pins{display:none!important}` });
await p.locator('.hv').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.querySelector('.hv')?.home, null, { timeout: 90000 }); await p.waitForTimeout(800);
const views = ['all', 'toilet', 'vanity', 'shower', 'kitchen', 'washer', 'heater', 'main', 'main-shut'];
const items = JSON.parse(await p.locator('.hv').getAttribute('data-items')), focus = Object.fromEntries(items.map((i) => [i.id, i.focus])); focus.all = [0, 0, 1.12]; focus['main-shut'] = focus.main;
const pins = {}, jobs = []; let n = 0, bytes = 0;
await p.locator('.hv [data-turn]').first().click(); await p.waitForTimeout(200);
for (let a = 0; a < 3; a++) {
  if (a) { await p.locator('.hv [data-turn]').last().click(); await p.waitForTimeout(200); }
  for (const v of views) {
    await p.evaluate(({ v, f }) => { const h = document.querySelector('.hv').home, id = v === 'all' ? null : v.replace('-shut', ''); h.shut(false); h.select(id); h.zoom(!!id); if (v === 'main-shut') h.shut(true); document.querySelector('.hv [data-scene]').dispatchEvent(new CustomEvent('scene:focus', { detail: id ? document.querySelector('.hv').shot(id) : f })); }, { v, f: focus[v] });
    await p.waitForTimeout(250);
    const { url, pin } = await p.evaluate(() => { const h = document.querySelector('.hv').home; const url = h.picture(); return { url, pin: h.pins() }; });
    pins[`${v}-${a}`] = pin;
    jobs.push(sharp(Buffer.from(url.split(',')[1], 'base64')).resize(SIZE, SIZE).webp({ quality: 92, smartSubsample: true }).toFile(`${out}/${v}-${a}.webp`).then((i) => { n++; bytes += i.size; }));
  }
}
await Promise.all(jobs); writeFileSync(`${out}/pins.json`, JSON.stringify(pins));
console.log(n, 'pictures', (bytes / 1e6).toFixed(2), 'MB, average', Math.round(bytes / n / 1024), 'KB in', Math.round((Date.now() - t0) / 1000), 's'); await b.close(); process.exit(0);
