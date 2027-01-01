/** Finds bad spacing on a finished page: things that touch, uneven rows, lopsided sections, cut or overlapping text.
 *  Runs inside the page (page.evaluate(layoutProblems)). Returns plain sentences; an empty list is a pass. */
export function layoutProblems() {
  const out = new Set(), W = innerWidth, seen = (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > .05; };
  const flows = (e) => !['absolute', 'fixed', 'sticky'].includes(getComputedStyle(e).position), name = (e) => `"${(e.innerText || e.getAttribute('alt') || e.querySelector?.('img')?.alt || e.className || e.tagName).toString().replace(/\s+/g, ' ').trim().slice(0, 44)}"`;
  const clear = (c) => !c || c === 'transparent' || /, 0\)$|\/ 0\)$/.test(c), box = (e) => { const s = getComputedStyle(e); return !clear(s.backgroundColor) || (parseFloat(s.borderTopWidth) > 0 && !clear(s.borderTopColor) && parseFloat(s.borderLeftWidth) > 0); };
  const button = (e) => e.matches('a,button') && box(e) && e.offsetHeight >= 36, text = (e) => /^(H[1-6]|P|DD|BLOCKQUOTE)$/.test(e.tagName) && e.innerText.trim(), pic = (e) => /^(PICTURE|IMG|FIGURE)$/.test(e.tagName);
  // The painted edges of an element: its own box when it has a background, else the boxes of what is in it.
  const edge = (e, side) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (box(e) || pic(e)) return r[side]; const pad = parseFloat(side === 'top' ? s.paddingTop : s.paddingBottom) || 0; return side === 'top' ? r.top + pad : r.bottom - pad; };
  const roots = [...document.querySelectorAll('main>*:not(.op)')].filter(seen);
  for (const root of roots) for (const p of [root, ...root.querySelectorAll('*')]) {
    if (p.closest('svg,form,dialog,iframe,canvas,[aria-hidden="true"],[hidden],[data-layout-skip]') || !seen(p)) continue;
    const kids = [...p.children].filter((k) => seen(k) && flows(k) && !k.matches('script,style,br,option,summary'));
    for (let i = 1; i < kids.length; i++) {
      const a = kids[i - 1], b = kids[i], ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), under = rb.top >= ra.bottom - 3 && Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left) > 8; if (!under) continue;
      const gap = Math.round(edge(b, 'top') - edge(a, 'bottom')), big = /^H[12]$/.test(a.tagName) && parseFloat(getComputedStyle(a).fontSize) >= 26;
      if (text(a) && button(b) && gap < 14) out.add(`button ${name(b)} is only ${gap}px under ${name(a)}`);
      else if (big && text(b) && gap < 8) out.add(`text ${name(b)} is only ${gap}px under its title ${name(a)}`);
      else if (text(a) && (pic(b) || box(b) && b.offsetHeight > 60) && gap < 12) out.add(`${name(b)} is only ${gap}px under ${name(a)}`);
      else if (button(a) && (text(b) || pic(b) || box(b)) && gap < 8) out.add(`${name(b)} is only ${gap}px under the button ${name(a)}`);
      else if (b.matches('a') && !text(a) && (box(a) || a.querySelector('li,article,blockquote')) && gap < (button(a) ? 8 : 14)) out.add(`link ${name(b)} is only ${gap}px under ${name(a)}`);
      else if (gap > 200 && W > 900 && !pic(a) && !pic(b)) out.add(`hole of ${gap}px between ${name(a)} and ${name(b)}`);
    }
    // Rows of three or more: the same space between each.
    const d = getComputedStyle(p).display; if (/grid|flex/.test(d) && kids.length >= 3) { const b0 = kids[0].getBoundingClientRect(), mid = (b) => (b.top + b.bottom) / 2, row = kids.filter((k) => { const b = k.getBoundingClientRect(); return Math.abs(b.top - b0.top) < 4 || Math.abs(mid(b) - mid(b0)) < 4; /* side by side, lined up by top or by middle */ }).map((k) => k.getBoundingClientRect()); if (row.length >= 3) { const g = row.slice(1).map((r, i) => r.left - row[i].right); const cs = getComputedStyle(p); if (g.length > 2 && Math.abs(row.at(-1).right - (p.getBoundingClientRect().right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth))) < 3) g.pop(); /* the last one is set against the far edge on purpose */ if (Math.max(...g) - Math.min(...g) > 3) out.add(`uneven gaps (${g.map(Math.round).join(', ')}px) in the row starting ${name(kids[0])}`); } }
    // Two texts on top of each other, text cut off, text outside its box.
    if (text(p) && p.scrollWidth > p.clientWidth + 2 && p.clientWidth > 0 && getComputedStyle(p).display !== 'inline') out.add(`${name(p)} is wider than its box`);
    if (text(p)) { const r = p.getBoundingClientRect(), c = getComputedStyle(p); if (r.left + parseFloat(c.paddingLeft) < 12 && r.right > 0 || (r.right - parseFloat(c.paddingRight) > W - 10 && r.left < W && !p.closest('[class*=rail],[class*=jobs],ul,ol'))) out.add(`${name(p)} touches the side of the screen`); }
  }
  // Sections: the space above the content and under it. Two sections on the same background read as one space, so there the sum counts.
  const paint = (e) => { const sh = getComputedStyle(e).boxShadow; if (/\d{4,}px/.test(sh)) return sh.match(/^(rgba?|color|oklab|oklch)\([^)]*\)/)?.[0] ?? sh; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor; if (!clear(c)) return c; } return ''; };
  const list = roots.filter((s) => s.matches('section,div') && s.offsetHeight > 40 && !s.matches('[data-layout-skip]')).map((s) => {
    const r = s.getBoundingClientRect(); let t = Infinity, b = -Infinity, flush = false, who = '';
    for (const e of s.querySelectorAll('*')) { if (e.closest('svg') && e.tagName !== 'svg' || !(e.matches('h1,h2,h3,h4,p,li,dt,dd,th,td,figcaption,blockquote,label,small,a,button,img,canvas,iframe,input,summary,svg') || box(e)) || (e.closest('[aria-hidden="true"]:not(svg)') && !e.matches('img')) || e.closest('[hidden]') || (e.closest('details:not([open])') && !e.closest('summary')) || !seen(e)) continue; let cut = false; for (let x = e; x && x !== s; x = x.parentElement) if (/inset\(50%/.test(getComputedStyle(x).clipPath)) cut = true; if (cut) continue; /* words for screen readers only */ const q = e.getBoundingClientRect(); if (q.bottom < r.top || q.top > r.bottom || q.right < 0 || q.left > W) continue; /* what a box with hidden overflow cuts away is not on the page */ let ct = -Infinity; for (let x = e.parentElement; x && x !== s; x = x.parentElement) if (/hidden|clip/.test(getComputedStyle(x).overflowY)) { const k = x.getBoundingClientRect(); if (q.bottom <= k.top || q.top >= k.bottom) ct = Infinity; else ct = Math.max(ct, k.top); } if (ct === Infinity) continue; const et = Math.max(ct, edge(e, 'top')); if (et < t) { t = et; who = `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ')[0]}`; } b = Math.max(b, Math.min(r.bottom, edge(e, 'bottom'))); if (q.width >= W - 24 && Math.abs(q.bottom - r.bottom) < 3 && box(e)) flush = true; }
    return { s, who, a: Math.round(t - r.top), z: Math.round((s.nextElementSibling && seen(s.nextElementSibling) ? Math.max(r.bottom, s.nextElementSibling.getBoundingClientRect().top) : r.bottom) - b), flush, crumb: Boolean(s.querySelector('[class*=crumb],[aria-label*=readcrumb]')), bg: paint(s), n: name(s.querySelector('h1,h2') ?? s), full: s.matches('.op-facts,.insh') };
  }).filter((x) => Number.isFinite(x.a));
  const heads = roots.map((s) => s.querySelector('h2')).filter((h) => h && seen(h)), lefts = heads.map((h) => { let w = h; for (let x = h; x && x.parentElement; x = x.parentElement) if (/\b(wrap|hw)\b/.test(x.className)) { w = x; break; } const r = w.getBoundingClientRect(); return w === h ? null : Math.round(r.left + parseFloat(getComputedStyle(w).paddingLeft)); });
  const common = Object.entries(lefts.reduce((o, l) => (l === null ? o : { ...o, [l]: (o[l] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1])[0]; if (common && common[1] > 2) lefts.forEach((l, i) => { if (l !== null && Math.abs(l - common[0]) > 6) out.add(`section ${name(heads[i])} starts ${l - common[0]}px off the edge the other sections share`); });
  // A card with the same color as what it lies on, and no line around it: its padding then reads as a crooked edge.
  for (const e of document.querySelectorAll('main :is(li,article,div)')) { const c = getComputedStyle(e); if (clear(c.backgroundColor) || parseFloat(c.borderTopLeftRadius) < 8 || parseFloat(c.paddingLeft) < 16 || parseFloat(c.borderTopWidth) > 0 || c.boxShadow !== 'none' || c.backgroundImage !== 'none' || !seen(e) || !flows(e) || e.closest('form,dialog,.op,.hero,[aria-hidden="true"]') || !e.innerText.trim()) continue; if (paint(e.parentElement) === c.backgroundColor && !e.parentElement.closest('picture')) out.add(`card ${name(e)} has the same color as the section behind it`); }
  const min = W > 900 ? 40 : 28;
  list.forEach((x, i) => { const up = list[i - 1], down = list[i + 1], top = up && up.bg === x.bg, end = down && down.bg === x.bg;
    if (x.a < 2 && x.z < 2 && !top && !end) return; /* a picture from edge to edge */
    if (!top && i && x.a < min) out.add(`section ${x.n} has only ${x.a}px above its content (${x.who})`);
    if (!end && !x.flush && x.z < min) out.add(`section ${x.n} has only ${x.z}px under its content`);
    if (top && !up.crumb && up.z + x.a < min) out.add(`only ${up.z + x.a}px between ${up.n} and ${x.n}`);
    if (top && !up.full && up.z + x.a > (W > 900 ? 260 : 190)) out.add(`${up.z + x.a}px of empty space between ${up.n} and ${x.n}`);
    if (!top && !end && i && !x.flush && Math.abs(x.a - x.z) > (W > 900 ? 64 : 48)) out.add(`section ${x.n} has ${x.a}px above and ${x.z}px under its content`); });
  return [...out];
}
