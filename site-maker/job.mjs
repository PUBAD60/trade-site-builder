// Runs one job on a builder whose log everybody can read. GitHub knows only a number; the job itself comes from the Site Maker, and the log goes back there.
// Nothing about the business is printed here.
import { spawn } from 'node:child_process';
const e = process.env, ref = e.REF ?? '', hook = (p, o = {}) => fetch(`${e.SITE_APP_URL}/hook/${p}`, { ...o, headers: { authorization: `Bearer ${e.SITE_APP_KEY}` }, signal: AbortSignal.timeout(25000) });
if (!/^(sm|pr)[\w-]{4,60}$/.test(ref)) { console.log('no job'); process.exit(1); }
let log = '', job = null; for (let i = 0; i < 3 && !job; i++) try { const r = await hook(`job/${ref}`); if (r.ok) job = await r.json(); else if (r.status === 404) break; } catch { await new Promise((r) => setTimeout(r, 2000)); }
if (!job) { console.log('no job'); process.exit(1); }
const run = (...a) => new Promise((ok) => { const c = spawn(process.execPath, ['site-maker/cloud.mjs', ...a], { env: { ...e, ...job, REF: ref, SITE_PRIVATE: '1' } }); for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { log += d; }); c.on('error', () => ok(1)); c.on('close', ok); });
const t = Date.now(), code = await run(); await run('--report');
await hook(`log/${ref}`, { method: 'POST', body: `${log.slice(-90000)}\nfinished with ${code} after ${Math.round((Date.now() - t) / 1000)}s\n` }).catch(() => {});
console.log(code ? 'stopped' : 'done'); process.exit(code ? 1 : 0);
