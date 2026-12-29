/** Calls back with true once the top of the page has scrolled away, false when it is back.
 *  The top is the home page hero, or the heading on any other page. */
export function afterHero(cb: (past: boolean) => void) {
  const h1 = document.querySelector('main h1');
  const top = document.querySelector('main .hero') ?? (location.pathname === '/' ? h1?.closest('section') : null) ?? h1;
  if (!top || !('IntersectionObserver' in window)) { cb(true); return; }
  new IntersectionObserver((es) => cb(!es[es.length - 1].isIntersecting)).observe(top);
}
