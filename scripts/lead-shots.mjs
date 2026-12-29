// node scripts/lead-shots.mjs <slug> [/path/ ...]   Desktop and phone pictures of a built site, cut into columns, in qa-out/<slug>/.
import { chromium } from 'playwright'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { mkdirSync, existsSync } from 'node:fs'; import sharp from 'sharp'; import { chromePath } from './chrome.mjs';
const [slug, ...rest] = process.argv.slice(2), root = `templates/${slug}/dist`, pages = rest.length ? rest : ['/'];
if (!slug || !existsSync(`${root}/index.html`)) { console.error('Build the site first.'); process.exit(1); }
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', avif: 'image/avif', woff2: 'font/woff2', png: 'image/png' };
const sv = createServer(async (q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; try { const b = await readFile(root + u); r.writeHead(200, { 'content-type': T[u.split('.').pop()] ?? 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
await new Promise((r) => sv.on('listening', r)); mkdirSync(`qa-out/${slug}`, { recursive: true });
const b = await chromium.launch({ executablePath: chromePath, ignoreDefaultArgs: ['--hide-scrollbars'] });
await Promise.all([[1440, 900, 720, 3], [390, 844, 390, 5]].map(async ([w, h, k, cols]) => { for (const u of pages) {
  const p = await b.newPage({ viewport: { width: w, height: h }, ...(w < 500 ? { isMobile: true, hasTouch: true } : {}) }); await p.goto(`http://localhost:${sv.address().port}${u}`, { waitUntil: 'load' }); await p.waitForTimeout(600);
  await p.addStyleTag({ content: '*{content-visibility:visible!important}' }); // draw far sections too
  const name = `qa-out/${slug}/${u === '/' ? 'home' : u.replace(/\W+/g, '-').replace(/^-|-$/g, '')}-${w}`;
  await p.screenshot({ path: `${name}-top.png` });
  const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 600) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(90); }
  await p.evaluate(() => Promise.race([Promise.all([...document.images].map((i) => i.decode().catch(() => 0))), new Promise((r) => setTimeout(r, 6000))]));
  if (await p.locator('iframe').count()) { await p.locator('iframe').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(3500); }
  await p.evaluate(() => { scrollTo(0, 0); document.querySelectorAll('body *').forEach((e) => { if (getComputedStyle(e).position === 'fixed') e.style.visibility = 'hidden'; }); }); await p.waitForTimeout(300);
  const s = await sharp(await p.screenshot({ fullPage: true })).resize(k).png().toBuffer(), m = await sharp(s).metadata(), ch = Math.ceil(m.height / cols), parts = [];
  for (let i = 0; i < cols && i * ch < m.height; i++) parts.push({ input: await sharp(s).extract({ left: 0, top: i * ch, width: k, height: Math.min(ch, m.height - i * ch) }).toBuffer(), left: i * (k + 12), top: 0 });
  await sharp({ create: { width: cols * (k + 12), height: ch, channels: 3, background: '#888888' } }).composite(parts).jpeg({ quality: 86 }).toFile(`${name}.jpg`); console.log(`${name}.jpg`); await p.close();
} }));
await b.close(); process.exit(0);
