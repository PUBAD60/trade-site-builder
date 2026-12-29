// node templates/hvac/scripts/shot.mjs <outDir> <width> <path...> : quick full-page screenshots from the dev server
import { chromium } from 'playwright'; import { chromePath } from '../../../scripts/chrome.mjs';
const [, , out, w, ...names] = process.argv, paths = names.map((n) => (n === "home" ? "/" : `/${n}/`)), b = await chromium.launch({ executablePath: chromePath });
await Promise.all(paths.map(async (p) => { const g = await b.newPage({ viewport: { width: +w, height: +w < 500 ? 780 : 900 } }); g.on('pageerror', (e) => console.log(p, e.message)); g.on('console', (m) => m.type() === 'error' && console.log(p, m.text().slice(0, 200)));
  await g.goto((process.env.BASE ?? 'http://localhost:4403') + p); await g.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } }); await g.waitForTimeout(process.env.WAIT ? +process.env.WAIT : 600); await g.evaluate(() => scrollTo(0, 0)); await g.waitForTimeout(200);
  await g.screenshot({ path: `${out}/${(p.replaceAll('/', '_').replace(/^_|_$/g, '') || 'home')}-${w}.png`, fullPage: true }); }));
await b.close();
