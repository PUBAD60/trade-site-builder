// Reads one public Google Maps listing, logged out, the way a visitor sees it. Usage: node scripts/maps-read.mjs "<maps link>" <out-dir>
// Writes <out-dir>/listing.json and the overview photos. If Google shows a check or a consent page it stops and says so: never work around it.
import { fullLink } from './lead/short-link.mjs';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { savePhoto } from './lead/photo.mjs';
import { chromePath } from './chrome.mjs';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export async function readMaps(link, out, log = () => {}) {
  fs.mkdirSync(out, { recursive: true });
  link = await fullLink(link);
  // A normal Chrome window, not signed in. Google often leaves reviews and photos out for a hidden browser. The window opens beside the screen;
  // with no screen at all (a server without xvfb) it falls back to a hidden one. Nothing is disguised, and nobody is logged in.
  const browser = await chromium.launch({ executablePath: chromePath, headless: false, args: ['--window-position=-2600,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] }).catch(() => chromium.launch({ executablePath: chromePath, headless: true }));
  try {
    const page = await (await browser.newContext({ viewport: { width: 1300, height: 1000 }, locale: 'en-US' })).newPage(); page.setDefaultTimeout(12000);
    const url = link.includes('hl=') ? link : link + (link.includes('?') ? '&' : '?') + 'hl=en';
    // The drawn map itself is not needed, and loading it is the heaviest part of the page.
    const light = (p) => p.route(/\/maps\/vt|\/kh\/|\/maps\/preview\/pegman/, (r) => r.abort()); await light(page);
    // The two gallery windows open at the same time as the listing, so they are ready when it is.
    let isListed; const listed = new Promise((r) => { isListed = r; }); // a small cloud computer opens the listing first, then the other two
    const ahead = ['By owner', /^Photo of/].map(async () => { const p = await (await browser.newContext({ viewport: { width: 1300, height: 1000 }, locale: 'en-US' })).newPage(); p.setDefaultTimeout(9000); await light(p); if (process.env.GITHUB_ACTIONS) await listed; await p.goto(url, { waitUntil: 'domcontentloaded' }).catch(() => {}); return p; }); for (const a of ahead) a.catch(() => {});
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('[role=main] h1', { timeout: 15000 }).catch(() => {});
    if (/consent\.google|\/sorry\//.test(page.url()) || !(await page.locator('[data-item-id=address],[data-item-id^="phone"]').first().waitFor({ timeout: 8000 }).then(() => true, () => false))) {
      await page.screenshot({ path: `${out}/stopped.png` });
      throw new Error('Google did not show the listing (a check, a consent page, or a wrong link). Paste the details by hand instead.');
    }
    isListed(); await page.waitForTimeout(800);
    const top = await page.evaluate(() => {
      const main = [...document.querySelectorAll('[role=main]')].find((m) => m.querySelector('h1')), a = (id) => document.querySelector(`[data-item-id^="${id}"]`);
      const label = (e) => (e?.getAttribute('aria-label') ?? '').replace(/^[^:]+:\s*/, '').trim();
      const labels = [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label'));
      const rating = labels.map((l) => l.match(/^(\d\.\d) stars/)).find(Boolean)?.[1], count = labels.map((l) => l.match(/^([\d,]+) reviews?$/)).find(Boolean)?.[1] ?? main.innerText.match(/\d\.\d\s*[\s\S]{0,12}?\(([\d,]+)\)/)?.[1];
      return { name: main.querySelector('h1').innerText.trim(), address: label(a('address')), phone: label(a('phone')), website: a('authority')?.href ?? '', category: (document.querySelector('button[jsaction*="category"]')?.innerText ?? '').trim(), rating: rating ?? main.innerText.match(/\n(\d\.\d)\n/)?.[1] ?? '', reviewCount: (count ?? '').replace(/,/g, ''), hours: labels.filter((l) => /^(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day/.test(l) && /open hours|Hours might/.test(l)), closed: /(Permanently|Temporarily) closed/i.exec(main.innerText)?.[0] ?? '' };
    });
    // "Friday (Christmas Day), 9 AM to 4 PM, Hours might differ, Copy open hours": a holiday week is marked, so nobody mistakes it for the normal week.
    const week = {}; for (const l of top.hours) { const d = DAYS.find((x) => l.startsWith(x)); if (d && !week[d]) week[d] = { time: l.replace(/^[A-Za-z]+(\s*\(.*\))?,?\s*/, '').replace(/,?\s*(Hours might differ|Copy open hours).*$/, '').trim(), special: /\(|might differ/.test(l) }; }
    top.hours = week; log(`${top.name}: ${top.rating} from ${top.reviewCount} reviews`);

    // The gallery, one picture at a time: each says who posted it. The business's own come first.
    let reviewPics = 0; const enough = () => reviewPics + [...seen.values()].filter((p) => p.own).length >= 16; // the mixed gallery only fills what the owner and reviewers did not
    const seen = new Map(), gallery = ['By owner', /^Photo of/].map(async (name, n) => {
      const p = await ahead[n].catch(() => null); if (!p) return; // a window of its own: a tab behind another one does not load
      const now = async () => { const id = decodeURIComponent(p.url()).match(/https?:\/\/lh\d\.googleusercontent\.com\/[^=!]+/)?.[0], by = await p.locator('[jsaction*="titlecard.attribution"]').first().getAttribute('aria-label', { timeout: 3000 }).catch(() => ''); if (id && !seen.has(id)) seen.set(id, { id, own: Boolean(by?.includes(top.name)), by: (by ?? '').replace(/^(View|Photo by|By)\s+/i, '').replace(/[’']s? profile$/i, '').trim() }); };
      try {
        await p.locator('[data-item-id]').first().waitFor();
        await p.getByRole('button', { name, exact: typeof name === 'string' }).first().click(); await p.waitForURL(/googleusercontent/, { timeout: 9000 }); await p.waitForTimeout(500); await now();
        const end = Date.now() + 16000;
        for (let i = 1; i < 12 && Date.now() < end; i++) { if (n && enough()) break; const at = p.locator(`[data-photo-index="${i}"]`).first(), was = p.url(); if (!(await at.count())) break; await at.click({ timeout: 2500 }); await p.waitForURL((u) => u.href !== was, { timeout: 3000 }).catch(() => {}); await p.waitForTimeout(350); await now(); }
      } catch (e) { if (process.env.MAPS_SHOTS) log(`gallery ${name}: ${e.message.split('\n')[0]}`); /* fewer pictures, never a stop */ } finally { if (process.env.MAPS_SHOTS) await p.screenshot({ path: `${out}/gallery-${typeof name === 'string' ? 'own' : 'all'}.png` }).catch(() => {}); await p.context().close().catch(() => {}); }
    });

    // Reviews, exact words.
    const tab = page.getByRole('tab', { name: /^Reviews/ }).first(); await tab.waitFor({ timeout: 6000 }).catch(() => {}); top.reviews = [];
    if (!(await tab.count())) { const id = page.url().match(/!1s(0x[0-9a-f]+:0x[0-9a-f]+)/)?.[1]; if (id) { await page.goto(`https://www.google.com/maps/place/x/data=!4m5!3m4!1s${id}!9m1!1b1?hl=en`, { waitUntil: 'domcontentloaded' }).catch(() => {}); await tab.waitFor({ timeout: 7000 }).catch(() => {}); } }
    if (await tab.count()) {
      await tab.click(); await page.locator('[data-review-id]').first().waitFor({ timeout: 8000 }).catch(() => {});
      for (let i = 0; i < 5; i++) { await page.mouse.move(280, 800); await page.mouse.wheel(0, 2500); await page.waitForTimeout(400); }
      await page.evaluate(() => document.querySelectorAll('button[aria-label="See more"], button[aria-label*=" more photos on "]').forEach((b) => b.click())); await page.waitForTimeout(500);
      top.reviews = await page.evaluate(() => { const got = new Map(); for (const c of document.querySelectorAll('[data-review-id][aria-label]')) { const id = c.dataset.reviewId; if (got.has(id)) continue; const stars = c.querySelector('[role=img][aria-label*="star"]')?.getAttribute('aria-label').match(/\d/)?.[0], when = [...c.querySelectorAll('span')].map((s) => s.textContent.trim()).find((t) => /^(Edited )?(a|an|\d+) (minute|hour|day|week|month|year)s? ago$/.test(t)) ?? '', text = (c.querySelector('[id][lang], .MyEned')?.innerText ?? '').replace(/\s*(See less|More|Less)$/, '').replace(/\n(Price assessment|Services|Response time|Quote wait time|Positive|Negative)\n[\s\S]*$/, '').trim(), pics = [...c.querySelectorAll('button[style*="googleusercontent"]')].filter((b) => /^(Photo \d|\+)/.test(b.getAttribute('aria-label') ?? '')).map((b) => (b.style.backgroundImage.match(/\/\/[^")=]+/) ?? [])[0]).filter(Boolean).map((u) => `https:${u}`); got.set(id, { name: c.getAttribute('aria-label').trim(), rating: Number(stars) || 0, when, text, ...(pics.length ? { pics } : {}) }); } return [...got.values()]; });
    }
    if (process.env.MAPS_SHOTS) await page.screenshot({ path: `${out}/reviews.png` }).catch(() => {});
    if (!top.reviewCount) { top.reviewCount = await page.evaluate(() => (document.body.innerText.match(/([\d,]+) reviews/)?.[1] ?? '').replace(/,/g, '')); } top.reviewsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(top.name)}`;
    reviewPics = new Set(top.reviews.filter((r) => r.rating >= 4 && r.pics).flatMap((r) => r.pics.slice(0, 5))).size; log(`${top.reviews.length} reviews read, of ${top.reviewCount || 'an unknown number'}`);
    const about = page.getByRole('tab', { name: /^About/ }).first(); top.about = '';
    if (await about.count()) { await about.click({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(900); top.about = await page.evaluate(() => (document.querySelector('[role=region][aria-label^="About"]')?.innerText ?? '').replace(/[\uE000-\uF8FF]/g, '').replace(/\n+/g, '\n').slice(0, 1500)); }
    log('about read'); await Promise.all(gallery); log('gallery read');
    // Customers often post the finished job with their review. Those show this business's work, so they come after the business's own, with the customer's name kept.
    const theirs = top.reviews.filter((r) => r.rating >= 4 && r.pics).flatMap((r) => r.pics.slice(0, 5).map((id) => ({ id, by: r.name }))), found = [...new Map([...[...seen.values()].filter((p) => p.own).map(({ id }) => ({ id })), ...theirs, ...[...seen.values()].filter((p) => !p.own && p.by && !/street view|google/i.test(p.by))].map((p) => [p.id, p])).values()].slice(0, 16);
    top.photos = (await Promise.all(found.map(async ({ id, by }, i) => { try { const r = await fetch(`${id}=w2400`, { signal: AbortSignal.timeout(20000) }), file = `g${i + 1}.jpg`; if (!r.ok) return null; const m = await savePhoto(Buffer.from(await r.arrayBuffer()), `${out}/${file}`); return m.width >= 500 ? { file, width: m.width, height: m.height, from: by ? `posted by ${by} on their Google page` : 'posted by the owner on Google', ...(by ? { by } : {}) } : null; } catch { return null; } }))).filter(Boolean);
    for (const r of top.reviews) delete r.pics; log(`${top.photos.length} photos: ${top.photos.filter((p) => !p.by).length} from the owner, ${top.photos.filter((p) => p.by).length} from customers`);
    top.link = link; top.read = new Date().toISOString(); fs.writeFileSync(`${out}/listing.json`, `${JSON.stringify(top, null, 2)}\n`);
    return top;
  } finally { await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 4000))]); }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [link, out] = process.argv.slice(2); if (!link || !out) { console.error('Usage: node scripts/maps-read.mjs "<maps link>" <out-dir>'); process.exit(1); }
  const t = Date.now(); try { await readMaps(link, out, (m) => console.log(`${((Date.now() - t) / 1000).toFixed(1)}s ${m}`)); process.exit(0); } catch (e) { console.error(e.message); process.exit(1); }
}
