// Puts a built site on its free Cloudflare Pages link. Usage: npm run publish-site <trade>   (run build and qa first)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { worker } from './preview-worker.mjs';
// This PC uses the copy in blog-studio; the cloud build installs its own and sets WRANGLER.
const bin = process.env.WRANGLER ?? 'node_modules/wrangler/bin/wrangler.js';
const trade = process.argv[2], dist = `templates/${trade}/dist`; let project = `trade-${trade}`, branch = process.argv[3] === '--preview' ? 'preview' : 'main';
const down = process.argv[3] === '--down'; // closing a link needs no built site
if (!trade || (!down && !existsSync(`${dist}/index.html`))) { console.error('Build the site first: npm run build <trade>'); process.exit(1); }
// Fingerprinted files can be cached for a year; photos keep their names when swapped, so a week.
if (!down) writeFileSync(`${dist}/_headers`, '/_astro/*\n  Cache-Control: public, max-age=31536000, immutable\n/photos/*\n  Cache-Control: public, max-age=604800\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');
// A preview with a countdown is switched off by the server when its time is up.
const timer = `templates/${trade}/preview.json`, code = `${dist}/_worker.js`; rmSync(code, { force: true }); rmSync(`${dist}/_routes.json`, { force: true });
if (down) { // take a preview offline: the link stays, but only sends visitors on
  const t = JSON.parse(readFileSync(timer, 'utf8')), d = `qa-out/_down/${trade}`; mkdirSync(d, { recursive: true }); writeFileSync(`${d}/index.html`, ''); writeFileSync(`${d}/_worker.js`, worker({ ends: new Date(0).toISOString(), then: t.then ?? 'https://designgrow.co/', slug: trade }));
  const r = spawnSync(process.execPath, [bin, 'pages', 'deploy', d, '--project-name', t.project, '--branch', t.branch ?? 'main', '--commit-dirty=true', '--force'], { encoding: 'utf8' }); console.log(r.status ? r.stderr : 'offline'); process.exit(r.status ?? 1);
}
// --switch puts an already built site on its link as it is, open or closed: the Site Maker decides which.
const flip = process.argv[3] === '--switch';
if ((flip || process.argv[3] === '--preview') && existsSync(timer)) {
  const t = JSON.parse(readFileSync(timer, 'utf8')), baked = readFileSync(`${dist}/index.html`, 'utf8').match(/data-ends="([^"]+)"/)?.[1];
  if (flip && !baked) { console.error('This site was built without a countdown.'); process.exit(1); }
  if (!flip && t.ends && baked !== t.ends) { console.error('The countdown on the page is out of date. Build again first.'); process.exit(1); }
  // "project" in preview.json gives the preview its own short link: https://<project>.pages.dev
  // With "branch" as well, it is one of many in a shared project: https://<branch>.<project>.pages.dev. Such a link works at once.
  if (t.project) { project = t.project; branch = t.branch ?? 'main'; }
  if (t.ends) { // Pictures, styles and scripts go out directly. Cloudflare counts only what the countdown code answers, so one visit costs a request per page and not one per picture.
    const only = readdirSync(dist, { withFileTypes: true }).filter((e) => e.isDirectory() && !readdirSync(`${dist}/${e.name}`, { recursive: true }).some((f) => String(f).endsWith('.html'))).map((e) => `/${e.name}/*`);
    writeFileSync(`${dist}/_routes.json`, JSON.stringify({ version: 1, include: ['/*'], exclude: only.slice(0, 90) }));
  writeFileSync(code, worker({ ...t, then: t.then ?? 'https://designgrow.co/', slug: trade, baked })); console.log('goes offline:', t.ends, 'then opens', t.then); }
}

// --force = classic Cloudflare Pages (free pages.dev link) instead of wrangler's hand-over to Workers.
const run = (...a) => spawnSync(process.execPath, [bin, ...a], { encoding: 'utf8' });
// The shared lead project already exists; asking again only costs time.
const made = project === 'dg-sites' && process.argv[3] !== '--create-only' ? { status: 1, stdout: 'already exists', stderr: '' } : run('pages', 'project', 'create', project, '--production-branch', 'main', '--force');
const out = `${made.stdout}${made.stderr}`;
if (made.status && !/already exists/i.test(out)) { console.error(out); process.exit(1); }
if (!made.status) console.log('address:', out.match(/https:\/\/[^\s]+pages\.dev/)?.[0]);
if (process.argv[3] === '--create-only') process.exit(0);
// Cloudflare now and then answers with an internal error when many sites go up together. Then it is tried again, up to four times.
let up; for (let i = 0; i < 4; i++) {
  if (i) await new Promise((ok) => setTimeout(ok, i * 6000 + Math.random() * 4000));
  up = run('pages', 'deploy', dist, '--project-name', project, '--branch', branch, '--commit-dirty=true', '--force'); if (!up.status) break;
}
console.log(`${up.stdout}${up.stderr}`.split('\n').filter((l) => /Success|complete|error/i.test(l)).join('\n')); process.exit(up.status ?? 1);
