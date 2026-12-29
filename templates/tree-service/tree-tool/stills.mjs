// From the repo root, with the dev server running: node templates/tree-service/tree-tool/stills.mjs http://localhost:4404 [modes...]
// Photographs the 3D scene for every mode. These stills are what phones, reduced motion and non-WebGL visitors see.
import { chromium } from 'playwright'; import sharp from 'sharp'; import { chromePath } from '../../../scripts/chrome.mjs';
const base = process.argv[2] ?? 'http://localhost:4404', only = process.argv.slice(3), out = 'templates/tree-service/public/tree/';
const modes = only.length ? only : ['now', 'deadwood', 'thin', 'raise', 'reduce', 'remove', 'top'];
const b = await chromium.launch({ executablePath: chromePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
await Promise.all([['wide', 1500, 1000, [1500, 900]], ['tall', 800, 960, [800, 480]]].map(async ([name, w, h, sizes]) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, reducedMotion: 'reduce' }); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.text().slice(0, 300))); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`${base}/dev-still/tree/`); await p.waitForFunction(() => window.ready, null, { timeout: 60000 });
  for (const m of modes) { const [mode, cuts] = m.split('+'); await p.evaluate(([a, c]) => window.shot(a, c), [mode, !!cuts]); const png = await p.screenshot(); for (const s of sizes) { await sharp(png).resize(s).avif({ quality: 52 }).toFile(`${out}${m.replace('+', '-')}-${name}-${s}.avif`); await sharp(png).resize(s).webp({ quality: 74 }).toFile(`${out}${m.replace('+', '-')}-${name}-${s}.webp`); } }
}));
await b.close(); console.log('done');
