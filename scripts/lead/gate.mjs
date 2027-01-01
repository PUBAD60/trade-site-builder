/** Looks through the finished site for anything that belongs to the base business or its demo, and for claims nobody confirmed. */
import fs from 'node:fs';
import { walk, digits, esc } from './util.mjs';

/** Facts of the base business, read from its own config, so a changed template is covered without editing this file. */
export function baseTraces(base, extra = []) {
  const T = new Set(extra), add = (v) => { if (typeof v === 'string' && v.trim().length > 3) T.add(v.trim()); };
  [base.brand.name, base.brand.short, base.contact.phone, base.contact.email, base.contact.street, base.contact.city, base.contact.emergency, base.trust?.insurer, base.trust?.warranty].forEach(add);
  for (const a of base.areas) { add(a.name); a.zips.forEach(add); }
  for (const r of base.reviews) { add(r.name); add(r.text.slice(0, 45)); }
  for (const l of base.trust?.licences ?? []) add(l.number);
  for (const p of base.extra?.projects ?? []) { add(p.title); add(p.name); add(p.summary); add(p.ask); }
  (base.extra?.moreZips ?? []).forEach(add); add(base.extra?.facebook); add(base.extra?.google);
  const d = digits(base.contact.phone); if (d.length === 10) T.add(`#${d}`); // # = compare digits only
  return [...T];
}
const visible = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;/g, "'").replace(/&quot;|&#34;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

export function gate({ dir, base, site, brief, adapter, reviews, work }) {
  const dist = `${dir}/dist`, bad = [], own = JSON.stringify(brief).toLowerCase(), files = walk(dist), text = files.filter((f) => /\.(html|js|css|xml|txt|svg|json)$/.test(f));
  const fail = (f, m) => bad.push(`${f}: ${m}`), pages = text.filter((f) => f.endsWith('.html'));
  const traces = baseTraces(base, adapter.traces).filter((t) => (t[0] === '#' ? !own.replace(/\D/g, '').includes(t.slice(1)) : !own.includes(t.toLowerCase())));
  const res = traces.filter((t) => t[0] !== '#').map((t) => [t, new RegExp(`(?<![\\w-])${esc(t)}${/\w$/.test(t) ? '(?!\\w)' : ''}`, /^[a-z]/.test(t) ? 'i' : '')]);
  const phones = traces.filter((t) => t[0] === '#').map((t) => t.slice(1));
  for (const f of text) {
    // Escaped text in scripts and attributes is checked too, not only what a visitor reads.
    const raw = fs.readFileSync(`${dist}/${f}`, 'utf8').replace(/&#39;|&#x27;/g, "'").replace(/&quot;|&#34;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\\u2019/g, '’');
    // A bundled script or a style sheet can hold a number that looks like a ZIP code.
    const code = /\.(js|css|svg)$/.test(f);
    for (const [t, re] of res) if (!(code && /^\d+$/.test(t)) && re.test(raw)) fail(f, `trace of the base business: "${t}"`);
    for (const p of phones) if (raw.replace(/[()\s.-]/g, '').includes(p)) fail(f, `base phone number ${p}`);
  }
  const note = `Design preview made for ${brief.facts.name.value}. Not the official site.`, F = (k) => brief.facts[k]?.confirmed && brief.facts[k].value;
  for (const f of pages) {
    const h = fs.readFileSync(`${dist}/${f}`, 'utf8'), v = visible(h);
    if (!v.includes(note)) fail(f, 'footer preview line is missing');
    if (!/<meta name="robots" content="[^"]*noindex/.test(h)) fail(f, 'noindex is missing');
    if (/<form[^>]+action="https?:/.test(h)) fail(f, 'a form posts to another site');
    if (/<form[^>]*data-quote(?![^>]*data-demo)/.test(h)) fail(f, 'the quote form is not in demo mode');
    if (/href="(mailto:|tel:|sms:)"|\bundefined\b|\bNaN\b|\[object/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) fail(f, 'an empty link or a missing value');
    for (const [re, why, ok] of [
      [/\$\s?\d[\d,]*/, 'a price', false], [/\b\d+\+? years?['’]? (of )?(experience|working|in business)|\bsince (19|20)\d\d\b/i, 'years in business', F('since')], [/\b\d+-year\b|\bwe (guarantee|warrant)\b/i, 'a warranty', F('warranty')],
      [/\bfree (quote|estimate|visit)|(quote|visit|estimate)s?[^.]{0,30} (is|are) free\b/i, 'a free visit or quote', false], [/\b(we are|we're|fully|our) (licensed|insured|bonded|certified)/i, 'a license or insurance claim', F('licences') || F('insurer') || F('credentials')],
      [/\b24\/7\b|\b(day (and|or) night|same[- ]day|on-call)\b/i, 'a round-the-clock or same-day promise', F('emergency')], [/\bsample (review|project|figure|text|business|photo|name)s?\b|lorem ipsum|made-up/i, 'demo wording', false],
    ]) { const m = v.match(re); if (m && !ok && !own.includes(m[0].toLowerCase())) fail(f, `${why} nobody confirmed: "${v.slice(Math.max(0, m.index - 40), m.index + m[0].length + 30).trim()}"`); }
    for (const m of h.matchAll(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/g)) { const same = (x) => String(x).replace(/\.{3}/g, '…').replace(/\s+/g, ' ').trim(), t = visible(m[1]); if (!reviews.some((r) => same(t).includes(same(r.text))) && !(brief.about?.says ?? []).some((x) => same(t).replace(/^[“"]|[”"]$/g, '') === same(x.quote)) /* a line the writer took word for word from one review */) fail(f, `a quote that is not in brief.json: "${t.trim().slice(0, 70)}"`); }
  }
  const has = (r) => fs.existsSync(`${dist}${r.replace(/[?#].*$/, '')}${/\.\w+$/.test(r.replace(/[?#].*$/, '')) ? '' : 'index.html'}`);
  for (const f of pages) for (const m of fs.readFileSync(`${dist}/${f}`, 'utf8').matchAll(/\shref="(\/[^"]*)"/g)) if (!has(m[1])) fail(f, `link to a page that is not there: ${m[1]}`);
  for (const f of text.filter((x) => x.endsWith('.xml'))) for (const m of fs.readFileSync(`${dist}/${f}`, 'utf8').matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)) if (!has(m[1])) fail(f, `lists a page that is not there: ${m[1]}`);
  if (!work.length && pages.some((f) => f.startsWith(adapter.workRoute.slice(1)))) fail(adapter.workRoute, 'work pages exist without own photos');
  if (!site.demo || site.quote.endpoint) fail('site.config.ts', 'demo mode is off or a form endpoint is set');
  // One line per problem, with a count when a problem is on many pages.
  const by = new Map(); for (const b of bad) { const i = b.indexOf(': '), k = b.slice(i + 2); by.set(k, [...(by.get(k) ?? []), b.slice(0, i)]); }
  return { pages: pages.length, traces: traces.length, bad: [...by].map(([k, f]) => `${f[0]}${f.length > 1 ? ` and ${f.length - 1} more` : ''}: ${k}`) };
}
