/** Timed previews only: tells the studio when the owner opens the link, what they click and how long they stay.
 *  Runs only on the pages.dev link, never on the owner's own domain. Sends no name, form answer or id; the tab keeps a random visit number until it closes. */
const URL_ = (import.meta.env.PUBLIC_VIEW_URL ?? ''), KEY = 'pv-visit';
interface Visit { sid: string; at: number; pages: string[]; clicks: string[]; depth: number; uc: string; us: string; ref: string; ended: boolean }
const real = location.hostname.endsWith('.pages.dev') && !navigator.webdriver, framed = window.top !== window;
if (real) try {
  const q = new URLSearchParams(location.search), old = sessionStorage.getItem(KEY);
  const v: Visit = old ? JSON.parse(old) : { sid: Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => n.toString(16).padStart(2, '0')).join(''), at: Date.now(), pages: [], clicks: [], depth: 0, uc: q.get('utm_campaign') ?? '', us: q.get('utm_source') ?? '', ref: document.referrer ? new URL(document.referrer).hostname : '', ended: false };
  const save = () => sessionStorage.setItem(KEY, JSON.stringify(v)), dur = () => Math.round((Date.now() - v.at) / 1000);
  const send = (t: 'open' | 'cta' | 'end', more = {}) => navigator.sendBeacon(URL_, JSON.stringify({ t, sid: v.sid, uc: v.uc, us: v.us, ref: v.ref, lang: navigator.language, w: innerWidth, dur: dur(), depth: v.depth, ...more }));
  const did = (label: string) => { if (v.clicks.includes(label)) return; v.clicks.push(label); save(); send('cta', { label }); };
  v.ended = false; // a refresh looks like leaving, so a page that opens again may report the real goodbye
  const page = location.pathname === '/' ? 'Home' : document.title.split(/[|,]/)[0].trim().slice(0, 38);
  if (!framed) { if (!v.pages.includes(page)) v.pages.push(page); if (!old) send('open'); save(); }
  if (location.pathname === '/thank-you/') did('Finished the quote form');
  let moving = false;
  addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a,button') as HTMLAnchorElement | null; if (!a) return;
    if (a.matches('[href^="tel:"]')) did('Call'); else if (a.matches('[href^="sms:"]')) did('Text'); else if (a.matches('[data-open-chat],.tchat-fab')) did('Chat');
    else if (a.matches('[data-use]')) did('Price from the 3D view');
    if (a.href && a.origin === location.origin && a.target !== '_blank') { moving = true; setTimeout(() => { moving = false; }, 4000); }
  }, true);
  addEventListener('submit', (e) => { moving = true; const f = e.target as HTMLElement; setTimeout(() => { moving = false; const d = f.querySelector<HTMLElement>('[data-done]'); if (f.matches('.qf') && d && !d.hidden) did('Finished the quote form'); }, 1500); }, true);
  addEventListener('scroll', () => { const h = document.documentElement; v.depth = Math.max(v.depth, Math.min(100, Math.round(((scrollY + innerHeight) / h.scrollHeight) * 100))); }, { passive: true });
  // One summary when they leave the tab. Going to another page of the site is not leaving.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'hidden' || framed) return; save(); if (moving || v.ended) return; v.ended = true; save(); send('end', { secs: v.pages, clicks: v.clicks }); });
} catch { /* storage or beacon blocked: the site works the same */ }
