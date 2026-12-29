// Re-renders the fallback pictures of the 3D yard. Run from the repo root while the dev server is up:
//   npm run dev landscaping -- --port 4401
//   node templates/landscaping/scripts/yard-stills.mjs http://localhost:4401
import { chromium } from 'playwright'; import sharp from 'sharp'; import { chromePath } from '../../../scripts/chrome.mjs';
const base = process.argv[2] ?? 'http://localhost:4401', out = process.argv[3] ?? 'templates/landscaping/public/yard', only = process.argv[4];
const b = await chromium.launch({ executablePath: chromePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.text().slice(0, 300))); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`${base}/design-your-yard/`); await p.locator('[data-scene]').scrollIntoViewIfNeeded(); await p.waitForFunction(() => window.__yard, null, { timeout: 90000 });
const presets = JSON.parse(await p.locator('[data-yard]').getAttribute('data-yard')).presets;
for (const o of presets) for (const t of ['day', 'dusk']) { if (only && `${o.id}-${t}` !== only) continue;
  const url = await p.evaluate(async ([pick, dusk]) => { window.__yard.set(pick, dusk, true); await new Promise((r) => setTimeout(r, 700)); return window.__yard.picture(1200); }, [o.pick, t === 'dusk']);
  const img = Buffer.from(url.split(',')[1], 'base64'); await sharp(img).webp({ quality: 80 }).toFile(`${out}/${o.id}-${t}.webp`);
  if (t === (o.id === 'evening' ? 'dusk' : 'day')) await sharp(img).resize(224, 168).webp({ quality: 76 }).toFile(`${out}/${o.id}-thumb.webp`);
}
await b.close();
