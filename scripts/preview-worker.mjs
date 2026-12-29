/** Server code for a timed preview. The closing time is not in these files: it is asked from the Site Maker, so a link opens or closes at once, with no build and no upload.
 *  After that time every address on the link, photos included, goes to `then`. `ends` is only used when the Site Maker does not answer; `baked` is the time written in the pages, swapped for the real one. */
const APP = (process.env.SITE_APP_URL ?? '');
export const worker = ({ ends, then, slug, baked = ends }) => `const THEN = ${JSON.stringify(then)}, ASK = ${JSON.stringify(`${APP}/live/${slug}`)}, BAKED = ${JSON.stringify(baked)};
let known = ${Date.parse(ends)}, at = 0;
async function closing() {
  if (Date.now() - at < (known > Date.now() ? 8000 : 1000)) return known; // open: looked up at most every 8 seconds; closed: every second
  try { const r = await fetch(ASK, { signal: AbortSignal.timeout(2500) }); if (r.ok) { const { ends } = await r.json(); if (Number.isFinite(ends)) known = ends; } } catch {}
  at = Date.now(); return known;
}
export default { async fetch(request, env) {
  const [ends, page] = await Promise.all([closing(), env.ASSETS.fetch(request)]);
  if (Date.now() >= ends) return new Response(null, { status: 302, headers: { Location: THEN, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  const html = (page.headers.get('Content-Type') || '').includes('text/html');
  const res = new Response(html && page.body ? (await page.text()).replaceAll(BAKED, new Date(ends).toISOString()) : page.body, page); res.headers.set('X-Robots-Tag', 'noindex');
  if (html) { res.headers.set('Cache-Control', 'no-store'); res.headers.delete('ETag'); res.headers.delete('Content-Length'); }
  return res;
} };
`;
