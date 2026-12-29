// node scripts/turn.mjs <script.mjs> [args]: waits for its turn, then runs one heavy job, so builds from several sessions never pile up.
import { spawnSync } from 'node:child_process';
import { queue } from './lock.mjs';
await queue('build');
const r = spawnSync(process.execPath, process.argv.slice(2), { stdio: 'inherit', env: { ...process.env, QA_NOW: '1' } }); process.exit(r.status ?? 1);
