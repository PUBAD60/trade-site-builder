// Heavy checks from different sessions queue here, so speed scores stay honest and the PC stays usable.
import { mkdirSync, writeFileSync, readFileSync, rmSync, statSync } from 'node:fs';
const dir = 'qa-out/.lock'; mkdirSync('qa-out', { recursive: true });
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
export async function queue(label) {
  for (let i = 0; ; i++) {
    try { mkdirSync(dir); writeFileSync(`${dir}/pid`, String(process.pid)); break; } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      let stale = false; try { stale = !alive(Number(readFileSync(`${dir}/pid`, 'utf8'))); } catch { try { stale = Date.now() - statSync(dir).mtimeMs > 10000; } catch {} }
      if (stale) { rmSync(dir, { recursive: true, force: true }); continue; }
      if (i === 0) console.log(`${label}: waiting for another check to finish...`); await new Promise((r) => setTimeout(r, 1000));
    }
  }
  process.on('exit', () => { try { rmSync(dir, { recursive: true, force: true }); } catch {} });
}
