// node scripts/site.mjs <dev|build|preview> <trade> [--port N]
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
const [cmd, trade, ...rest] = process.argv.slice(2);
const all = readdirSync('templates');
if (!trade || !existsSync(`templates/${trade}/astro.config.mjs`)) { console.error(`Pick a template: ${all.join(', ')}`); process.exit(1); }
const r = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', cmd, '--root', `templates/${trade}`, ...rest], { stdio: 'inherit' });
process.exit(r.status ?? 1);
