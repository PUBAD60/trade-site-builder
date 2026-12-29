// What the lists and the CRM show about a business: how to call it, where it is, its Google listing and its own website. From its brief; empty when not known.
import fs from 'node:fs';
import { ROOT } from '../scripts/lead/util.mjs';
export const details = (slug) => {
  const dir = `${ROOT}/templates/${slug}`, f = `${dir}/brief.json`;
  if (!fs.existsSync(f)) { // finished by hand, before briefs existed: its own settings say the same
    const c = fs.existsSync(`${dir}/site.config.ts`) ? fs.readFileSync(`${dir}/site.config.ts`, 'utf8') : '', g = (k) => c.match(new RegExp(`\\b${k}: ?'([^']+)'`))?.[1] ?? '';
    return { phone: g('phone'), address: [g('street'), g('city'), [g('state') || g('region'), g('zip') || g('postal')].filter(Boolean).join(' ')].filter(Boolean).join(', '), maps: g('maps'), website: '' };
  }
  const b = JSON.parse(fs.readFileSync(f, 'utf8')), v = (k) => { const x = b.facts?.[k]?.value; return String(x?.text ?? x ?? '').trim(); };
  const maps = v('maps'), town = [v('city'), [v('state') || v('region'), v('postal')].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  return { phone: v('phone'), address: [v('street'), town].filter(Boolean).join(', '), maps: /^https:\/\//.test(maps) ? maps : '', website: /^https?:\/\//.test(b.website ?? '') ? b.website : '' };
};
