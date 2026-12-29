// node scripts/lead-brief.mjs "<Google Maps link | phone | name>" [--city <city>] [--slug <slug>] [--force]
// Finds one lead in the leads CSV and writes templates/<slug>/brief.json. Every fact has a source and confirmed true or false.
import fs from 'node:fs';
import { ROOT, CSV, SOURCES, TRADES, stop, readCsv, displayName, slugify, digits, phoneText } from './lead/util.mjs';
import { findServices } from './lead/services.mjs';
import { parseReviews, extract, doubt } from './lead/reviews.mjs';

const args = process.argv.slice(2), flag = (n) => { const i = args.indexOf(n); return i < 0 ? '' : args.splice(i, 2)[1] ?? ''; };
const city = flag('--city').toLowerCase(), wantSlug = flag('--slug'), force = args.includes('--force');
let q = args.filter((a) => !a.startsWith('--')).join(' ').trim();
if (!q) stop('give a Google Maps link, a phone number or a business name');
if (!fs.existsSync(CSV)) stop(`leads file not found: ${CSV}`);
if (/^https?:\/\/(maps\.app\.)?goo\.gl\//.test(q)) { try { q = (await fetch(q, { redirect: 'follow' })).url; } catch { stop('could not open the short link. Paste the long link, the phone number or the name.'); } }

const rows = readCsv(CSV), norm = (s) => displayName(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
let hits;
if (/^https?:/.test(q)) {
  // cid=123, or the 0x...:0x<hex cid> part of a long link
  const cid = q.match(/[?&]cid=(\d+)/)?.[1] ?? (q.match(/0x[0-9a-f]+:0x([0-9a-f]+)/i) ? BigInt('0x' + q.match(/0x[0-9a-f]+:0x([0-9a-f]+)/i)[1]).toString() : '');
  const place = decodeURIComponent(q.match(/\/place\/([^/@?]+)/)?.[1] ?? '').replace(/\+/g, ' ');
  hits = cid ? rows.filter((r) => r.maps_link.includes(`cid=${cid}&`) || r.maps_link.endsWith(`cid=${cid}`)) : [];
  if (!hits.length && place) hits = rows.filter((r) => norm(r.maps_name || r.name) === norm(place));
} else if (digits(q).length === 10 && !/[a-z]/i.test(q)) hits = rows.filter((r) => [r.phone, r.maps_phone].some((p) => digits(p) === digits(q)));
else {
  hits = rows.filter((r) => [r.name, r.maps_name].some((n) => n && norm(n) === norm(q)));
  if (!hits.length) hits = rows.filter((r) => [r.name, r.maps_name].some((n) => n && norm(n).includes(norm(q))));
}
if (city) hits = hits.filter((r) => r.city.toLowerCase() === city);
if (!hits.length) stop('no lead matches. Check the spelling, or try the phone number.');
if (hits.length > 1) stop(`${hits.length} leads match. Run again with the phone number, or add --city:\n${hits.slice(0, 8).map((r) => `  ${r.name}, ${r.city}, ${r.phone}`).join('\n')}`);
const r = hits[0];
if (!TRADES.includes(r.niche)) stop(`no template for the trade "${r.niche}"`);
if (/closed/.test(r.maps_status)) stop(`Google shows this business as ${r.maps_status.replace(/_/g, ' ')}. Check before building.`);

const name = displayName(r.maps_name || r.name), checked = r.maps_checked_at.slice(0, 10), G = `Google Maps listing, read ${checked}`, ok = r.maps_verified === 'ok';
const F = (value, source, confirmed) => ({ value: value || '', source: value ? source : '', confirmed: Boolean(value && confirmed) });
const addr = r.maps_address.match(/^(?:(.*),\s*)?([^,]+),\s*([A-Z]{2})\s*(\d{5})?/) ?? [];
const reviews = parseReviews(r.maps_top3_reviews), said = reviews.flatMap((v) => [...(v.text.match(/[^.!?]+[.!?]*/g) ?? []), v.tags]).filter((t) => t && !doubt(t));
const ST = Object.fromEntries('Alabama AL,Alaska AK,Arizona AZ,Arkansas AR,California CA,Colorado CO,Connecticut CT,Delaware DE,Florida FL,Georgia GA,Hawaii HI,Idaho ID,Illinois IL,Indiana IN,Iowa IA,Kansas KS,Kentucky KY,Louisiana LA,Maine ME,Maryland MD,Massachusetts MA,Michigan MI,Minnesota MN,Mississippi MS,Missouri MO,Montana MT,Nebraska NE,Nevada NV,New Hampshire NH,New Jersey NJ,New Mexico NM,New York NY,North Carolina NC,North Dakota ND,Ohio OH,Oklahoma OK,Oregon OR,Pennsylvania PA,Rhode Island RI,South Carolina SC,South Dakota SD,Tennessee TN,Texas TX,Utah UT,Vermont VT,Virginia VA,Washington WA,West Virginia WV,Wisconsin WI,Wyoming WY,District of Columbia DC'.split(',').map((x) => [x.slice(0, -3), x.slice(-2)]));
const tel = digits(r.maps_phone || r.phone), fbOk = r.facebook_url && !/profile\.php\/?$/.test(r.facebook_url);
const hoursPart = r.maps_hours && !/24 hours/i.test(r.maps_hours);

const facts = {
  name: F(name, G, ok || r.name),
  legalName: F(r.maps_name || r.name, G, ok),
  phone: F(tel && phoneText(tel), r.maps_phone ? G : 'leads list', tel.length === 10 && r.phone_match !== 'no'),
  email: F(r.email, r.email_source || 'leads list', r.email && !/unverified/i.test(r.email_source)),
  street: F(addr[1], G, ok), city: F(addr[2] || r.city, addr[2] ? G : 'leads list', true), region: F(addr[3] || ST[r.state], addr[3] ? G : 'leads list', true), state: F(r.state, 'leads list', true), postal: F(addr[4], G, ok),
  category: F(r.maps_category, G, ok),
  rating: F(r.maps_rating && Number(r.maps_rating), G, ok), reviewCount: F(r.maps_reviews && Number(r.maps_reviews), G, ok),
  maps: F(r.maps_link.replace(/&hl=.*$/, ''), G, ok),
  facebook: F(fbOk ? r.facebook_url.replace(/about\/?$/, '') : '', 'leads list, matched by name and phone', r.fb_match === 'confirmed'),
  hours: F(hoursPart ? [] : '', '', false), // [{ days, time }]. The list only has "Open, closes 5 PM", which is not a week of hours.
  emergency: F('', '', false), since: F('', '', false), licences: F('', '', false), insurer: F('', '', false), warranty: F('', '', false), story: F('', '', false),
  brandColor: F('', '', false), logo: F('', '', false),
};
const services = findServices(r.niche, r.maps_category, said);
const brief = {
  slug: '', trade: r.niche, made: new Date().toISOString().slice(0, 10), facts, services,
  areas: facts.city.value ? [{ name: facts.city.value, zips: facts.postal.value ? [facts.postal.value] : [], source: 'address on Google Maps', confirmed: true }] : [],
  reviews: reviews.map((v) => ({ name: v.name, rating: v.rating, text: extract(v.text), source: 'Google', when: `${v.age}, as of ${checked}`, url: facts.maps.value, confirmed: ok })).filter((v) => v.text && v.rating >= 4),
  photos: [], // { id, file: "photos-raw/x.jpg", alt, own: true, use: ["work", "hero"], title }
};
let slug = wantSlug || slugify(name);
if (SOURCES.includes(slug)) slug = `${slug}-${slugify(facts.city.value)}`;
if (SOURCES.includes(slug)) stop('that slug is a source template. Use --slug.');
brief.slug = slug;
const words = { email: 'email', street: 'street address', postal: 'ZIP code', facebook: 'Facebook page', hours: 'opening hours', since: 'year started', licences: 'license numbers', insurer: 'insurance', warranty: 'warranty', brandColor: 'brand color', logo: 'logo file', emergency: 'after-hours calls', story: 'their own story', rating: 'Google rating', reviewCount: 'review count' };
brief.missing = [...Object.keys(words).filter((k) => !facts[k].value).map((k) => words[k]), ...(brief.photos.length ? [] : ['their own photos']), ...(brief.reviews.length ? [] : ['review text']), ...(brief.areas.length < 2 ? ['towns they cover beyond the home town'] : [])];
brief.ask = [...Object.keys(words).filter((k) => facts[k].value && !facts[k].confirmed).map((k) => `${words[k]}: ${facts[k].value} (${facts[k].source})`), ...services.filter((s) => !s.confirmed).map((s) => `do they offer: ${s.name}`), ...(r.niche === 'landscaping' && facts.phone.value ? ['does this number take texts? The site says "Text a photo"'] : [])];

const dir = `${ROOT}/templates/${slug}`, file = `${dir}/brief.json`;
if (fs.existsSync(file) && !force) stop(`${file} is already there. Edit it by hand, or add --force to start again.`);
fs.mkdirSync(`${dir}/photos-raw`, { recursive: true });
fs.writeFileSync(file, JSON.stringify(brief, null, 2) + '\n');
console.log(`${name}, ${r.niche}, ${facts.city.value} ${facts.region.value}\nWrote templates/${slug}/brief.json\nMissing: ${brief.missing.join(', ')}\nNot confirmed, ask the owner: ${brief.ask.join('; ') || 'nothing'}${r.website_found || r.maps_website ? '\nNote: this lead may already have a website. Look at it first.' : ''}\nNext: node scripts/lead-site.mjs ${slug}`);
