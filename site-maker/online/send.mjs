// Puts one finished site, with its two pictures, into the online Site Maker's list. Used by every build that the online page did not start itself.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import sharp from 'sharp';
import { ROOT } from '../../scripts/lead/util.mjs'; import { details } from '../details.mjs';
const KEYFILE = path.join(os.homedir(), 'site-maker-app.key');
const where = () => [process.env.SITE_APP_URL || (process.env.SITE_APP_URL ?? ''), process.env.SITE_APP_KEY || (fs.existsSync(KEYFILE) && fs.readFileSync(KEYFILE, 'utf8').trim())];
/** Asks the online Site Maker something, for the page on this PC. */
export async function ask(path, body = {}) { const [url, key] = where(), r = await fetch(`${url}/hook/${path}`, { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) }), j = await r.json(); if (!r.ok) throw new Error(j.error); return j; }
export async function sendLead(r) {
  const [url, key] = where(); if (!key) return 'no key';
  const post = (p, type, body) => fetch(`${url}/hook/${p}`, { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': type }, body, signal: AbortSignal.timeout(20000) });
  const a = await post('lead', 'application/json', JSON.stringify({ ...details(r.slug), ...r })); let n = 0;
  for (const [w, k] of [[1440, 'pc'], [390, 'phone']]) { const f = `${ROOT}/qa-out/${r.slug}/home-${w}-top.png`; if (fs.existsSync(f) && (await post(`shot/${r.slug}/${k}`, 'image/jpeg', await sharp(f).resize({ width: Math.min(w, 1100) }).jpeg({ quality: 80 }).toBuffer())).ok) n++; }
  return `${a.status}, ${n} pictures`;
}
