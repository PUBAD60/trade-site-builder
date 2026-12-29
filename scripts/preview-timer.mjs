// Starts (or restarts) a preview's countdown. Usage: node scripts/preview-timer.mjs <site> [days=3] [send-visitors-to] [--link=short-name]
// Then build and publish. The bar on the page and the shutdown on the server both read this one file.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const [site, days = '3', then = 'https://designgrow.co/'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!site || !existsSync(`templates/${site}/site.config.ts`) || !(Number(days) > 0)) { console.error('Usage: node scripts/preview-timer.mjs <site> [days] [url]'); process.exit(1); }
const file = `templates/${site}/preview.json`, old = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}; // keeps the short link name
const project = process.argv.find((a) => a.startsWith('--link='))?.slice(7) ?? old.project; // short link: https://<name>.pages.dev
const ends = new Date(Date.now() + Number(days) * 864e5).toISOString();
writeFileSync(`templates/${site}/preview.json`, `${JSON.stringify({ ...old, ends, then, ...(project && { project }) }, null, 2)}\n`); console.log(`${site} goes offline at ${ends}, then opens ${then}`);
