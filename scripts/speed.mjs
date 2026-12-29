// node scripts/speed.mjs <url> : Lighthouse mobile, median of 3
import { queue } from './lock.mjs'; import lighthouse from 'lighthouse'; import { launch } from 'chrome-launcher'; import { chromePath } from './chrome.mjs';
await queue('Speed test');
const chrome = await launch({ chromePath: chromePath, chromeFlags: ['--headless=new'] }); const runs = [];
for (let i = 0; i < 3; i++) { const { lhr } = await lighthouse(process.argv[2], { port: chrome.port, onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] }); runs.push(lhr); }
try { await chrome.kill(); } catch {}
const r = runs.sort((a, b) => a.categories.performance.score - b.categories.performance.score)[1], v = (k) => r.audits[k].displayValue;
console.log(Object.fromEntries(Object.entries(r.categories).map(([k, c]) => [k, Math.round(c.score * 100)])), { LCP: v('largest-contentful-paint'), CLS: v('cumulative-layout-shift'), TBT: v('total-blocking-time'), weight: v('total-byte-weight') });
