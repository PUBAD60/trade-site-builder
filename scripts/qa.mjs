// npm run qa <trade> [-- --shots] : checks the built site (run build first). Exit 1 on any failure.
import { layoutProblems } from './layout-check.mjs';
import { createServer } from 'node:http';
import { readFileSync, existsSync, readdirSync, mkdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { chromePath } from './chrome.mjs';
import { queue as waitTurn } from './lock.mjs';
const trade = process.argv[2], shots = process.argv.includes('--shots'), dist = `templates/${trade}/dist`, out = `qa-out/${trade}`; mkdirSync(out, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain' };
const locate = (p) => { const f = join(dist, decodeURIComponent(p)); if (existsSync(f) && statSync(f).isDirectory()) return existsSync(join(f, 'index.html')) ? join(f, 'index.html') : null; return existsSync(f) ? f : null; };
const srv = createServer((q, s) => { const f = locate(new URL(q.url, 'http://x').pathname); if (!f) { s.writeHead(404).end(); return; } const type = MIME[extname(f)] ?? 'application/octet-stream', b = readFileSync(f), z = /text|json|svg|xml/.test(type); s.writeHead(200, { 'content-type': type, ...(z && { 'content-encoding': 'gzip' }) }).end(z ? gzipSync(b) : b); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}`;
const pages = []; (function walk(d, u) { for (const e of readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) walk(join(d, e.name), `${u}${e.name}/`); else if (e.name === 'index.html') pages.push(u); })(dist, '/');
const errs = [], warn = [], links = new Map(), titles = new Map();
if (!process.env.QA_NOW) await waitTurn('QA'); // the Site Maker does not wait behind routine checks
const browser = await chromium.launch({ executablePath: chromePath, ignoreDefaultArgs: ['--hide-scrollbars'] });
async function visit(path) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), page = await ctx.newPage(), bad = (m) => errs.push(`${path}  ${m}`);
  page.on('console', (m) => m.type() === 'error' && bad(`console: ${m.text().slice(0, 160)}`)); page.on('pageerror', (e) => bad(`script: ${e.message.slice(0, 160)}`));
  page.on('response', (r) => r.status() >= 400 && bad(`${r.status()} ${r.url().replace(base, '')}`));
  // Only the Google map frame may load from outside; the page itself still may not.
  const maps = /^https:\/\/(www|maps)\.google\.com\/maps/, inMap = (r) => { let f; try { f = r.frame(); } catch { return false; } if (f === page.mainFrame()) return false; return maps.test(f.url()) || (r.isNavigationRequest() && maps.test(r.url())); };
  page.on('request', (r) => { if (!r.url().startsWith(base) && /^http/.test(r.url()) && !inMap(r)) bad(`outside request: ${r.url().slice(0, 100)}`); });
  await page.goto(base + path, { waitUntil: 'load' });
  const info = await page.evaluate(() => ({ title: document.title, desc: document.querySelector('meta[name=description]')?.content ?? '', h1: document.querySelectorAll('h1').length, links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')), text: document.body.innerText }));
  if (info.h1 !== 1) bad(`${info.h1} h1 tags`); if (!info.desc) bad('no meta description'); if (titles.has(info.title)) bad(`same title as ${titles.get(info.title)}`); titles.set(info.title, path);
  if (/lorem ipsum|\bundefined\b|\[object/i.test(info.text) || /\bNaN\b/.test(info.text)) bad('placeholder or broken text on page');
  // A question list that runs the whole page is hard to read on a computer. Title left, questions right.
  for (const m of await page.evaluate(() => innerWidth < 1200 ? [] : [...document.querySelectorAll('main details>summary')].filter((e) => e.offsetWidth > 940 && /\?$/.test(e.textContent.trim())).slice(0, 1).map((e) => 'question list is ' + e.offsetWidth + 'px wide'))) bad(m);
  // Home page musts. Sections that run together, a map without a ZIP check and reviews without the Google mark were all missed by eye before.
  if (path === '/') for (const m of await page.evaluate(() => {
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), out = [], bg = (e) => { for (; e; e = e.parentElement) { cv.clearRect(0, 0, 1, 1); cv.fillStyle = getComputedStyle(e).backgroundColor; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; if (d[3] > 250) return d.join(); } return ''; };
    const s = [...document.querySelectorAll('main>*')].filter((e) => e.offsetHeight > 40 && !e.matches('.op,.op-facts,.insh,.hero,.facts'));
    for (let i = 1; i < s.length; i++) if (bg(s[i]) === bg(s[i - 1])) out.push('no break between "' + (s[i - 1].querySelector('h2')?.innerText ?? '') + '" and "' + (s[i].querySelector('h2')?.innerText ?? '') + '"');
    if (document.querySelector('.op,.hero')) { if (!document.querySelector('.amap iframe,iframe.gmap')) out.push('no map'); if (!document.querySelector('.amap [data-cov],section:has(iframe.gmap) [data-cov]')) out.push('map without a ZIP check'); if (document.querySelector('.gc') && document.querySelectorAll('.gc-top .sign,.gc-top svg[data-google],.gc-top svg').length < document.querySelectorAll('.gc-list li').length * 2) out.push('a review without the Google mark'); }
    return out; })) bad(m);
  for (const h of info.links) { if (h === '#' || h === '') bad('dead "#" link'); else if (h.startsWith('/') || h.startsWith('#')) links.set(h.startsWith('#') ? path + h : h, path); }
  // The menus of the wide header: pointing at a link opens its menu, all of it on the screen, and leaving closes it.
  if (path === '/') for (const w of [1440, 1250]) {
    await page.setViewportSize({ width: w, height: 800 }); await page.mouse.move(5, 790); await page.waitForTimeout(250);
    for (const li of await page.locator('[data-nm],[data-mn]').all()) {
      if (!(await li.isVisible())) continue; const word = (await li.locator('a').first().innerText()).trim(); await li.locator('a').first().hover(); await page.waitForTimeout(260);
      const box = await li.evaluate((e) => { const p = e.querySelector('.nm-c,.mn-panel'), b = p?.getBoundingClientRect(); return b && b.width ? { l: b.left, r: b.right, b: b.bottom, w: document.documentElement.clientWidth } : null; });
      if (!box) bad(`${w}px: the "${word}" menu does not open on hover`); else if (box.l < 0 || box.r > box.w || box.b > 800) bad(`${w}px: the "${word}" menu runs off the screen`);
      const link = li.locator('.nm-l,.mn-link,.mn-work a').first(); if (box && await link.count()) { await link.hover(); await page.waitForTimeout(260); if (!(await link.isVisible())) bad(`${w}px: the "${word}" menu closes on the way to it`); }
      if (w === 1440 && shots) await page.screenshot({ path: `${out}/menu-${word.toLowerCase().replace(/\W+/g, '-')}.png` });
      await page.mouse.move(5, 790); await page.waitForTimeout(320); if (await li.evaluate((e) => { const p = e.querySelector('.nm-p,.mn-panel'); return p && !p.hidden; })) bad(`${w}px: the "${word}" menu stays open`);
    }
  }
  for (const w of path === '/' ? [2560, 1940, 1440, 1280, 1024, 768, 390, 360] : [1440, 768, 390, 360]) {
    await page.setViewportSize({ width: w, height: w < 500 ? 780 : 900 });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } scrollTo(0, 0); await Promise.all([...document.images].map((i) => i.complete || new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 3000); }))); });
    // Lazy photos: ask for all of them and wait, so only a photo that truly fails counts as broken.
    await page.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.complete ? 0 : new Promise((ok) => { i.onload = i.onerror = ok; setTimeout(ok, 5000); }); })));
    const r = await page.evaluate(() => {
      const cw = document.documentElement.clientWidth, name = (e) => `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ')[0]}`;
      const vis = (e) => { const b = e.getBoundingClientRect(); return b.width && b.height && getComputedStyle(e).visibility !== 'hidden'; };
      const wide = document.documentElement.scrollWidth > cw ? [...document.querySelectorAll('body *')].filter((e) => { const b = e.getBoundingClientRect(); return vis(e) && b.right > cw + 0.5 && !e.children.length; }).map((e) => `${name(e.parentElement)}>${name(e)} "${e.textContent.trim().slice(0, 30)}"`).slice(0, 4).join(', ') : '';
      return { wide, over: document.documentElement.scrollWidth - cw, broken: [...document.images].filter((i) => vis(i) && !i.naturalWidth).map((i) => i.currentSrc || i.src),
        small: [...document.querySelectorAll('button,a[class],input:not([type=radio]):not([type=checkbox]),select')].filter((e) => vis(e) && !e.closest('p,.qf-trap') && e.getBoundingClientRect().height < 40 && e.getBoundingClientRect().right > 0).map(name).slice(0, 6) };
    });
    if (r.over > 0) bad(`${w}px: page scrolls sideways by ${r.over}px, too wide: ${r.wide}`); r.broken.forEach((b) => bad(`${w}px: broken image ${b.replace(base, '')}`));
    // The browser leaves out sections that are off screen, so for this check all of them are drawn.
    const drawn = await page.addStyleTag({ content: '*{content-visibility:visible!important}' }); await page.waitForTimeout(60);
    for (const m of await page.evaluate(layoutProblems)) bad(`${w}px: ${m}`); await drawn.evaluate((e) => e.remove());
    if (w === 390 && r.small.length) warn.push(`${path}  small tap targets: ${[...new Set(r.small)].join(', ')}`);
    if (w === 1440 || w === 390) { const a = await new AxeBuilder({ page }).exclude('iframe').options({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'], resultTypes: ['violations'] }).analyze(); a.violations.forEach((v) => bad(`${w}px: ${v.id} (${v.nodes.length}) ${v.nodes[0].target}`)); }
    if (shots && w !== 768) await page.screenshot({ path: `${out}/${(path.replaceAll('/', '_').replace(/^_|_$/g, '') || 'home')}-${w}.png`, fullPage: true });
  }
  await ctx.close();
}
const queue = [...pages]; await Promise.all(Array.from({ length: Number(process.env.QA_JOBS) || 3 }, async () => { while (queue.length) { const p = queue.shift(); await visit(p).catch((e) => errs.push(`${p}  ${e.message.split('\n')[0]}`)); } }));
await browser.close();
for (const [h, from] of links) { const u = new URL(h, base), f = locate(u.pathname); if (!f) errs.push(`${from}  broken link ${h}`); else if (u.hash.length > 1 && !readFileSync(f, 'utf8').includes(`id="${u.hash.slice(1)}"`)) errs.push(`${from}  no target for ${h}`); }
srv.close();
warn.forEach((w) => console.log('warn ', w)); errs.forEach((e) => console.log('FAIL ', e));
console.log(`${pages.length} pages, ${errs.length} failures, ${warn.length} warnings`); process.exit(errs.length ? 1 : 0);
