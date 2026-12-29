// Small shared helpers for lead-brief.mjs and lead-site.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..').replace(/\\/g, '/');
export const CSV = process.env.LEADS_CSV ?? 'none';
export const TRADES = ['landscaping', 'electrical', 'hvac', 'tree-service', 'roofing', 'pest-control', 'plumbing', 'windows'];
/** Folders the tool must never write to. */
export const SOURCES = [...TRADES, 'yard-base'];
export const stop = (msg) => { console.error(`STOP: ${msg}`); process.exit(1); };

export function readCsv(file) {
  const s = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''), rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) { if (c !== '"') cell += c; else if (s[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift();
  return rows.map((r) => Object.fromEntries(head.map((k, i) => [k, (r[i] ?? '').trim()])));
}

const SMALL = new Set(['and', 'of', 'the', 'in', 'for', 'by']), KEEP = new Set(['HVAC', 'AC', 'A/C', 'LLC', 'USA', 'US', 'II', 'III', 'DFW', 'NYC']);
/** Name as people say it: no LLC or Inc, and no all capitals. The legal name stays in the brief. */
export function displayName(raw) {
  let n = raw.replace(/\s+/g, ' ').replace(/[,.]?\s+(L\.?L\.?C\.?|INC\.?|CORP\.?|CO\.? LLC|LTD\.?)$/i, '').replace(/[,\s]+$/, '').trim();
  if (n.length > 6 && n === n.toUpperCase()) n = n.split(' ').map((w, i) => (KEEP.has(w) || !/[AEIOUY]/.test(w) || /[&.]/.test(w) ? w : i && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w[0] + w.slice(1).toLowerCase())).join(' ');
  return n;
}
export const slugify = (s) => s.toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const digits = (s) => String(s ?? '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
export const phoneText = (d) => `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
export const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Every file under a folder, as forward-slash paths relative to it. */
export function walk(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name), base) : [path.relative(base, path.join(dir, e.name)).replace(/\\/g, '/')]));
}
/** Value of a fact, only when it is confirmed. */
export const fact = (brief, key) => (brief.facts[key]?.confirmed ? brief.facts[key].value : '');
