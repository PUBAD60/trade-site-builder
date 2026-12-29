// Renders the still pictures of the 3D house. Start the dev server first, then from the repo root:
//   node templates/pest-control/tools/still.mjs http://localhost:4406 [--look <folder>]   (--look also saves turned views for checking)
import { chromium } from 'playwright'; import sharp from 'sharp'; import { chromePath } from '../../../scripts/chrome.mjs';
const base = process.argv[2] ?? 'http://localhost:4406', out = 'templates/pest-control/public/house', look = process.argv.includes('--look') && process.argv.at(-1);
const b = await chromium.launch({ executablePath: chromePath, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1500, height: 1100 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.text().slice(0, 300))); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`${base}/find/`); await p.waitForSelector('[data-check][data-ready]', { state: 'attached', timeout: 20000 });
await p.addStyleTag({ content: 'body *{visibility:hidden!important;background:none!important}html,body{background:none!important}.ck-pic{width:760px!important;height:633px!important;margin:0!important;aspect-ratio:auto!important}.ck-pic,.ck-scene,.ck-scene canvas{visibility:visible!important}astro-dev-toolbar{display:none!important}' });
await p.locator('[data-pic]').dispatchEvent('pointerdown'); await p.waitForSelector('[data-scene][data-state=live]', { state: 'attached', timeout: 30000 }); await p.waitForTimeout(1200);
const shot = async (name, save) => { const png = await p.locator('[data-pic]').screenshot({ omitBackground: true }); if (save) for (const w of [760, 1520]) { await sharp(png).resize(w).webp({ quality: 82, alphaQuality: 90 }).toFile(`${out}/${name}-${w}.webp`); if (name === 'house') await sharp(png).resize(w).avif({ quality: 58 }).toFile(`${out}/${name}-${w}.avif`); } if (look) await sharp(png).flatten({ background: '#eff3f8' }).jpeg({ quality: 88 }).toFile(`${look}/${name}.jpg`); };
await shot('house', true);
await p.locator('[data-treat]').dispatchEvent('click'); await p.waitForTimeout(500); await shot('house-treat', true); await p.locator('[data-treat]').dispatchEvent('click');
if (look) { for (const [n, d] of [['left', '-1'], ['right', '1']]) { for (let i = 0; i < (n === 'right' ? 4 : 2); i++) await p.locator(`[data-turn="${d}"]`).dispatchEvent('click'); await p.waitForTimeout(500); await shot(n, false); } }
await b.close(); console.log('done');
