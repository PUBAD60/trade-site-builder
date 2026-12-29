// node templates/hvac/scripts/stills.mjs [url]  : re-renders the eight fallback pictures and the pin positions.
// Run it after changing colours. Needs the dev server: npm run dev hvac -- --port 4403
import { chromium } from 'playwright'; import sharp from 'sharp'; import { mkdirSync, writeFileSync } from 'node:fs';
import { chromePath } from '../../../scripts/chrome.mjs';
const url = process.argv[2] ?? 'http://localhost:4403/new-system/', out = 'templates/hvac/public/house', pins = {}; mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: chromePath, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1300, height: 1100 }, reducedMotion: 'reduce' });
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.text().slice(0, 300))); p.on('pageerror', (e) => console.log(e.message));
await p.goto(url); await p.locator('[data-scene]').scrollIntoViewIfNeeded(); await p.mouse.move(400, 400); await p.mouse.move(420, 400); await p.waitForSelector('[data-scene][data-state]', { timeout: 60000 });
console.log(await p.getAttribute('[data-scene]', 'data-state'));
await p.addStyleTag({ content: '.stage{position:fixed!important;inset:0 auto auto 0!important;width:1200px!important;height:960px!important;z-index:99;border-radius:0!important;margin:0!important}header{display:none!important}.pins,.season,.turns,.view img{visibility:hidden!important}' });
await p.waitForTimeout(500);
for (const s of ['ac-furnace', 'heat-pump', 'dual-fuel', 'ductless']) for (const season of ['summer', 'winter']) {
  await p.evaluate(([s, season]) => { const h = document.querySelector('[data-scene]').house; h.set(s, season); }, [s, season]); await p.waitForTimeout(350);
  pins[s] = await p.evaluate(() => document.querySelector('[data-scene]').house.pins());
  const img = await p.screenshot({ clip: { x: 0, y: 0, width: 1200, height: 960 } });
  const f = await sharp(img).webp({ quality: 80 }).toFile(`${out}/${s}-${season}.webp`); console.log(s, season, Math.round(f.size / 1024) + ' KB');
}
writeFileSync('templates/hvac/src/content/pins.json', JSON.stringify(pins)); await b.close();
