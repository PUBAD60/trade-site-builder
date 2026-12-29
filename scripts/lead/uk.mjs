// Businesses in the UK: postcodes, phone numbers, and the words that differ. Used by brief.mjs and lead-site.mjs.
import fs from 'node:fs';
import { walk } from './util.mjs';
const POST = /\b([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})\b/i;
export const isUk = (address = '', phone = '') => /united kingdom|\bUK$/i.test(address.trim()) || /^\s*(\+|00)44/.test(phone);
/** 07429 358781 for people, 447429358781 for the call link. */
export const ukPhone = (p) => { const n = String(p ?? '').replace(/\D/g, '').replace(/^00/, '').replace(/^44/, '').replace(/^0/, ''); if (!/^\d{9,10}$/.test(n)) return null; const d = `0${n}`; return { text: /^02/.test(d) ? `${d.slice(0, 3)} ${d.slice(3, 7)} ${d.slice(7)}` : /^01\d1|^011/.test(d) ? `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}` : `${d.slice(0, 5)} ${d.slice(5)}`, tel: `+44${n}` }; };
/** "12 High Street, Glasgow G1 1AA, United Kingdom" */
export const ukAddress = (a = '') => { const m = a.replace(/,?\s*(United Kingdom|UK)\s*$/i, '').match(POST); if (!m) return null; const before = a.slice(0, m.index).replace(/[,\s]+$/, '').split(/,\s*/); return { city: before.pop(), street: before.join(', '), postal: `${m[1]} ${m[2]}`.toUpperCase() }; };
/** Our samples are written for the US. This turns the copied site into UK wording. Only the lead's own copy is touched. */
export function ukWords(dir) {
  const W = [[/\/\^\\d\{5\}\$\//g, '/^[A-Z]{1,2}\\d[A-Z\\d]?(\\s*\\d[A-Z]{2})?$/i'], [/\b5-digit ZIP( code)?\b/g, 'postcode'], [/, message and data rates may apply\./g, '.'], [/ Message and data rates may apply\./g, ''], [/\bZIP codes\b/g, 'postcodes'], [/\bZIP code\b/g, 'postcode'], [/\bZIPs\b/g, 'postcodes'], [/\bZIP\b/g, 'postcode'], [/\bzip code\b/g, 'postcode'], [/\bcell phone\b/g, 'mobile'], [/\bneighbor/g, 'neighbour'], [/\bNeighbor/g, 'Neighbour'], [/\bsidewalk/g, 'pavement'], [/\byard sign/g, 'garden sign'], [/\bgeneral liability\b/g, 'public liability'], [/\bworkers[’']? compensation\b/g, 'employers’ liability']];
  const all = (d) => (fs.existsSync(`${dir}/${d}`) ? walk(`${dir}/${d}`).map((x) => `${dir}/${d}/${x}`) : []);
  for (const p of [...all('src'), ...all('content'), `${dir}/site.config.ts`, `${dir}/lead.data.ts`]) { if (!/\.(astro|ts|mjs|json)$/.test(p) || /manifest\.json$/.test(p)) continue; const s = fs.readFileSync(p, 'utf8'); let n = s; for (const [a, b] of W) n = n.replace(a, () => b); if (n !== s) fs.writeFileSync(p, n); }
}
