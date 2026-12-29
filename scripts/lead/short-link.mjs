// Opens Google's short links (maps.app.goo.gl, goo.gl, share.google) and gives back the full one.
// Some internet providers answer with a wrong address for goo.gl, so a public name lookup is the second try. The certificate is still checked.
import https from 'node:https';
const SHORT = /^(maps\.app\.goo\.gl|goo\.gl|share\.google)$/i;
const publicLookup = async (host) => {
  for (const u of [`https://cloudflare-dns.com/dns-query?type=A&name=${host}`, `https://dns.google/resolve?type=A&name=${host}`]) {
    try { const j = await (await fetch(u, { headers: { accept: 'application/dns-json' }, signal: AbortSignal.timeout(6000) })).json(); const ips = (j.Answer ?? []).filter((a) => a.type === 1).map((a) => a.data); if (ips.length) return ips; } catch {}
  }
  return [];
};
const hop = (url, ip) => new Promise((ok, no) => {
  const lookup = ip && ((_h, o, cb) => (o?.all ? cb(null, [{ address: ip, family: 4 }]) : cb(null, ip, 4)));
  const r = https.get(url, { headers: { 'user-agent': 'Mozilla/5.0' }, agent: false, ...(lookup && { lookup }) }, (s) => { s.resume(); clearTimeout(t); ok(s.headers.location ? new URL(s.headers.location, url).href : ''); });
  const t = setTimeout(() => r.destroy(new Error('timed out')), 2500); r.on('error', (e) => { clearTimeout(t); no(e); });
});
export async function fullLink(link) {
  let url = new URL(/^https?:\/\//i.test(link) ? link : `https://${link}`); url.protocol = 'https:';
  for (let i = 0; i < 5 && SHORT.test(url.hostname); i++) {
    let next = null; try { next = await hop(url.href); } catch {}
    if (next === null) for (const ip of (await publicLookup(url.hostname)).slice(0, 3)) { try { next = await hop(url.href, ip); break; } catch {} }
    if (next === null) throw new Error('Google\'s short link does not open from this internet connection right now. Open it in your browser, copy the long address from the address bar and paste that.');
    if (!next) throw new Error('Google does not know this short link. Copy the link again from Google Maps.');
    url = new URL(next);
  }
  return url.href;
}
