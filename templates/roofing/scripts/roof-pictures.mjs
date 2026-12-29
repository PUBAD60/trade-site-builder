// Phone pictures of the 3D house, made from the built site. Run from trade-templates: node templates/roofing/scripts/roof-pictures.mjs
// Build first. Each run works for about 50 s and skips pictures already made, so run it again until it prints "all made". Then build again.
// Delete templates/roofing/public/tool/p to remake all of them (after changing house.ts or the colors in site.config.ts).
import { chromium } from 'playwright'; import sharp from 'sharp'; import { createServer } from 'node:http'; import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const dir = 'templates/roofing', dist = `${dir}/dist`, out = `${dir}/public/tool/p`, W = 1000, H = 700, BUDGET = 50000; mkdirSync(out, { recursive: true });
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', avif: 'image/avif', woff2: 'font/woff2', json: 'application/json' };
const srv = createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; try { const d = readFileSync(dist + u); r.writeHead(200, { 'content-type': T[u.split('.').pop()] ?? 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0);
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }), t0 = Date.now();
const p = await (await b.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })).newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`http://localhost:${srv.address().port}/`);
await p.addStyleTag({ content: `.tool{grid-template-columns:${W}px 392px!important;width:max-content;border-radius:0!important;border:0!important;overflow:visible!important}.tool-stage{border-radius:0!important}.tool-view{width:${W}px!important;height:${H}px!important;min-height:0!important}.tool-pins{visibility:hidden!important}.tool-turn{display:none!important}` });
await p.locator('.tool-view').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.querySelector('.tool-view')?.dataset.state === 'live', null, { timeout: 60000 }); await p.waitForTimeout(800);
const v = JSON.parse(await p.locator('[data-tool]').getAttribute('data-visual')), layers = v.layers.map((l) => l.id);
const settle = () => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30)))));
const angle = (a) => p.evaluate((a) => { const t = document.querySelector('[data-tool]'), b = t.querySelector('[data-recenter]'); ['-99', '1.2'].forEach((d) => { b.dataset.turn = d; b.click(); }); if (a !== 1) t.querySelector(`[data-turn="${a - 1}"]`).click(); }, a);
const click = (q) => p.evaluate((q) => document.querySelector(q).click(), q);
const shot = async (file) => { await settle(); const png = await p.locator('.tool-view').screenshot({ animations: 'disabled' }); const i = await sharp(png).resize(W, H).webp({ quality: 62 }).toFile(`${out}/${file}`); n++; bytes += i.size; };
let n = 0, bytes = 0, done = true; const pins = existsSync(`${out}/pins.json`) ? JSON.parse(readFileSync(`${out}/pins.json`, 'utf8')) : {};
const over = () => Date.now() - t0 > BUDGET;
work: for (let a = 0; a < 3; a++) {
  await click('button[data-mode="color"]'); await angle(a); await settle();
  for (const [wi] of v.walls.entries()) for (const m of v.materials) for (const [ci] of m.colors.entries()) {
    const file = `c-${m.value}-${ci}-${wi}-${a}.webp`; if (existsSync(`${out}/${file}`)) continue; if (over()) { done = false; break work; }
    await p.evaluate(([wi, mv, ci]) => { const t = document.querySelector('[data-tool]'); t.querySelectorAll('[name=tool-wall]')[wi].click(); t.querySelector(`[name=tool-material][value="${mv}"]`).click(); t.querySelectorAll(`[name=tool-color-${mv}]`)[ci].click(); }, [wi, m.value, ci]);
    await shot(file);
  }
  await p.evaluate(() => { const t = document.querySelector('[data-tool]'); t.querySelectorAll('[name=tool-wall]')[0].click(); t.querySelector('[name=tool-material]').click(); t.querySelector('[name^=tool-color-]').click(); });
  await click('button[data-mode="layers"]'); await angle(a); await settle();
  for (const l of [null, ...layers]) {
    const file = `l-${l ?? 'none'}-${a}.webp`; if (existsSync(`${out}/${file}`) && pins[`${l ?? 'none'}-${a}`]) continue; if (over()) { done = false; break work; }
    await p.evaluate((l) => { const t = document.querySelector('[data-tool]'), on = t.querySelector('[data-layer][aria-expanded="true"]'); if (on && on.dataset.layer !== l) on.click(); if (l && t.querySelector(`[data-layer="${l}"]`).getAttribute('aria-expanded') !== 'true') t.querySelector(`[data-layer="${l}"]`).click(); }, l);
    await shot(file);
    pins[`${l ?? 'none'}-${a}`] = await p.evaluate(() => { const el = document.querySelector('.tool-view'), w = el.clientWidth, h = el.clientHeight, o = {};
      el.querySelectorAll('[data-pin]').forEach((s) => { const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(s.style.transform); if (m) o[s.dataset.pin] = [+(m[1] / w * 100).toFixed(2), +(m[2] / h * 100).toFixed(2)]; }); return o; });
  }
}
writeFileSync(`${out}/pins.json`, JSON.stringify(pins));
// the pictures shown before the live house starts (and where it cannot) are the start view of each mode
if (done) { copyFileSync(`${out}/c-${v.materials[0].value}-0-0-1.webp`, `${dir}/public/tool/still-color.webp`); copyFileSync(`${out}/l-none-1.webp`, `${dir}/public/tool/still-layers.webp`); }
console.log(n, 'pictures made', n ? `average ${Math.round(bytes / n / 1024)} KB` : '', done ? 'all made' : 'not finished: run again', Math.round((Date.now() - t0) / 1000), 's'); await b.close(); process.exit(0);
