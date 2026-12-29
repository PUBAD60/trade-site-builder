/** Draws the front wall and every style drawing on the site. Pure strings, so it runs at build time and in the browser. */
export type Sash = 'double-hung' | 'casement' | 'awning' | 'sliding' | 'picture';
export type Grid = 'none' | 'colonial' | 'prairie' | 'top';
export interface Design { styles: [Sash, Sash, Sash]; out: string; in: string; grid: Grid; trim: string; siding: string; view: 'out' | 'in' }
export interface Hex { out: string; in: string; trim: string; siding: string }

const n2 = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
/** Lighten (+) or darken (-) a hex colour. */
export const shade = (hex: string, k: number) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return '#' + v.map((c) => n2(k >= 0 ? c + (255 - c) * k : c * (1 + k)).toString(16).padStart(2, '0')).join(''); };
const r = (x: number, y: number, w: number, h: number, fill: string, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${more ? ' ' + more : ''}/>`;

/** Bars across one pane of glass. */
function bars(x: number, y: number, w: number, h: number, grid: Grid, hex: string, isTop: boolean) {
  if (grid === 'none') return '';
  const t = 5, v: number[] = [], z: number[] = []; let vh = h;
  if (grid === 'prairie') { const i = Math.min(26, w * 0.2, h * 0.2); v.push(i, w - i); z.push(i, h - i); }
  else {
    const cols = Math.max(2, Math.round(w / 62)); for (let i = 1; i < cols; i++) v.push((w * i) / cols);
    if (grid === 'colonial') { const rows = Math.max(1, Math.round(h / 78)); for (let i = 1; i < rows; i++) z.push((h * i) / rows); }
    else if (!isTop) return '';
    else if (h > 190) { vh = h * 0.3; z.push(vh); }
  }
  const hi = shade(hex, 0.18), lo = shade(hex, -0.22);
  return v.map((i) => r(x + i - t / 2, y, t, vh, hex) + r(x + i + t / 2 - 1, y, 1, vh, lo)).join('') + z.map((i) => r(x, y + i - t / 2, w, t, hex) + r(x, y + i - t / 2, w, 1, hi)).join('');
}
/** One sash: stiles, glass, bars. `ref` is a unique prefix for the gradient ids. */
function sash(x: number, y: number, w: number, h: number, hex: string, grid: Grid, inside: boolean, ref: string, isTop = true, attr = '') {
  const s = 11, gx = x + s, gy = y + s, gw = w - s * 2, gh = h - s * 2;
  const glass = inside ? r(gx, gy, gw, gh, '#ffffff', 'opacity=".1"')
    : r(gx, gy, gw, gh, `url(#${ref}g)`) + `<path d="M${gx} ${gy + gh * 0.62}L${gx + gw * 0.62} ${gy}H${gx + gw * 0.86}L${gx} ${gy + gh * 0.86}Z" fill="#fff" opacity=".13"/>`;
  const frame = `<path fill-rule="evenodd" d="M${x} ${y}h${w}v${h}h${-w}zM${gx} ${gy}v${gh}h${gw}v${-gh}z" fill="${hex}"/>`;
  const edge = `<path d="M${x + 0.5} ${y + h - 0.5}V${y + 0.5}H${x + w - 0.5}" fill="none" stroke="${shade(hex, 0.3)}"/><path d="M${x + w - 0.5} ${y + 0.5}V${y + h - 0.5}H${x + 0.5}" fill="none" stroke="${shade(hex, -0.32)}"/><path d="M${gx} ${gy + gh}V${gy}H${gx + gw}" fill="none" stroke="#000" stroke-opacity=".34" stroke-width="2"/>`;
  return `<g ${attr}>${glass}${bars(gx, gy, gw, gh, grid, hex, isTop)}${frame}${edge}</g>`;
}
/** Frame and sashes for one opening. The moving sash gets class "sash" and its open position in --t. */
export function unit(style: Sash, x: number, y: number, w: number, h: number, hex: string, grid: Grid, inside: boolean, ref: string) {
  const f = 9, ix = x + f, iy = y + f, iw = w - f * 2, ih = h - f * 2;
  const move = (t: string, o: string) => `class="sash" style="--t:${t};transform-origin:${o}"`;
  const hole = inside ? '' : r(ix, iy, iw, ih, `url(#${ref}d)`);
  let s = '';
  if (style === 'double-hung') {
    const m = ih / 2, up = sash(ix, iy, iw, m + 6, hex, grid, inside, ref), low = sash(ix, iy + m - 6, iw, m + 6, hex, grid, inside, ref, false, move(`translateY(${-(m - 26)}px)`, '0 0'));
    s = inside ? up + low : low + up;
  } else if (style === 'sliding') {
    const m = iw / 2; const fixed = sash(ix, iy, m + 6, ih, hex, grid, inside, ref), slide = sash(ix + m - 6, iy, m + 6, ih, hex, grid, inside, ref, true, move(`translateX(${-(m - 26)}px)`, '0 0'));
    s = inside ? fixed + slide : slide + fixed;
  } else if (style === 'casement') {
    const k = inside ? 8 : -11, one = iw < 230;
    if (one) s = sash(ix, iy, iw, ih, hex, grid, inside, ref, true, move(`skewY(${-k}deg) scaleX(.4)`, `${ix}px ${iy + ih / 2}px`));
    else { const m = iw / 2; s = sash(ix, iy, m, ih, hex, grid, inside, ref, true, move(`skewY(${-k}deg) scaleX(.4)`, `${ix}px ${iy + ih / 2}px`)) + sash(ix + m, iy, m, ih, hex, grid, inside, ref, true, move(`skewY(${k}deg) scaleX(.4)`, `${ix + iw}px ${iy + ih / 2}px`)); }
  } else if (style === 'awning') s = sash(ix, iy, iw, ih, hex, grid, inside, ref, true, move('scaleY(.74)', `0 ${iy}px`));
  else s = sash(ix, iy, iw, ih, hex, grid, inside, ref);
  const lip = `<path fill-rule="evenodd" d="M${x} ${y}h${w}v${h}h${-w}zM${ix} ${iy}v${ih}h${iw}v${-ih}z" fill="${shade(hex, -0.08)}"/><path d="M${ix} ${iy + ih}V${iy}H${ix + iw}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="2"/>`;
  return hole + s + lip;
}
const defs = (p: string) => `<linearGradient id="${p}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c0d0"/><stop offset=".48" stop-color="#7890a1"/><stop offset=".62" stop-color="#51636b"/><stop offset="1" stop-color="#3d4a4e"/></linearGradient><linearGradient id="${p}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2226"/><stop offset="1" stop-color="#39403f"/></linearGradient><linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9d5e6"/><stop offset="1" stop-color="#eef5f7"/></linearGradient>`;

/** Openings as seen from outside, in drawing units. */
export const OPENINGS = [{ x: 150, y: 128, w: 206, h: 326 }, { x: 438, y: 128, w: 324, h: 326 }, { x: 844, y: 128, w: 206, h: 326 }];
export const VIEW = { w: 1200, h: 640 };

/** A soft line of trees for the view from the room. */
const trees = (p: string) => { let s = 11, o = ''; const q = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (const [f, y, m] of [['#83a084', 356, 46], ['#5f7f5b', 384, 40]] as const) for (let x = -20; x < 1230; x += 30) { const h = m * (0.75 + q() * 0.7); o += `<ellipse cx="${x + Math.round(q() * 20)}" cy="${y}" rx="${Math.round(h * 0.62)}" ry="${Math.round(h)}" fill="${f}"/>`; } return `<filter id="${p}b"><feGaussianBlur stdDeviation="3"/></filter><g filter="url(#${p}b)">${o}</g>` + r(0, 388, 1200, 90, '#9db57c'); };

export function wall(d: Design, c: Hex, p = 'w', ring: number | 'all' | null = null) {
  const inside = d.view === 'in', W = VIEW.w, H = VIEW.h, open = OPENINGS.map((o) => (inside ? { ...o, x: W - o.x - o.w } : o));
  const out: string[] = [`<defs>${defs(p)}</defs>`];
  if (!inside) {
    const b = c.siding, lo = shade(b, -0.26), hi = shade(b, 0.3), T = c.trim, tl = shade(T, -0.2);
    out.push(r(0, 0, W, 556, b));
    for (let y = 24; y < 556; y += 22) out.push(r(0, y + 19, W, 3, lo, 'opacity=".55"'), r(0, y, W, 1.5, hi, 'opacity=".8"'));
    out.push(r(0, 0, W, 26, T), r(0, 24, W, 2, tl), r(0, 26, W, 26, '#0c151c', 'opacity=".2"'), r(0, 52, W, 12, '#0c151c', 'opacity=".08"'));
    out.push(r(0, 540, W, 18, T), r(0, 556, W, 3, tl), r(0, 559, W, 45, '#a3a39c'), r(0, 559, W, 8, '#000', 'opacity=".2"'));
    for (let x = 0; x < W; x += 80) out.push(r(x, 559, 1.5, 45, '#84857f'));
    out.push(r(0, 604, W, 36, '#7d8b62'), r(0, 604, W, 5, '#5f6c49'));
    open.forEach((o, i) => {
      const x = o.x - 20, y = o.y - 22, w = o.w + 40, h = o.h + 40;
      out.push(r(x + 5, y + 5, w + 2, h + 12, '#0c151c', 'opacity=".2"'), r(x, y, w, h, T), r(x, y, 2, h, shade(T, 0.4)), r(x + w - 2, y, 2, h, tl));
      out.push(r(x - 9, y - 10, w + 18, 11, T), r(x - 9, y + 1, w + 18, 3, '#0c151c', 'opacity=".25"'), r(o.x, o.y - 1, o.w, 1, tl));
      out.push(unit(d.styles[i], o.x, o.y, o.w, o.h, c.out, d.grid, false, p));
      out.push(r(x - 8, o.y + o.h, w + 16, 13, T), r(x - 8, o.y + o.h + 13, w + 16, 4, '#0c151c', 'opacity=".28"'));
    });
  } else {
    out.push(r(0, 0, W, H, '#ebe9e4'));
    out.push(`<clipPath id="${p}c">${open.map((o) => `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"/>`).join('')}</clipPath><g clip-path="url(#${p}c)">${r(0, 100, W, 240, `url(#${p}s)`)}<path d="M0 330C90 262 170 300 250 268S430 226 540 270 720 236 820 262 1040 220 1200 276V420H0Z" fill="#8ea893"/>${trees(p)}</g>`);
    out.push(r(0, 556, W, 84, '#c4a27a'));
    for (let y = 572; y < H; y += 20) out.push(r(0, y, W, 1.5, '#a98760'));
    open.forEach((o) => out.push(`<path d="M${o.x + 26} 566h${o.w - 10}l54 74h${-o.w + 4}z" fill="#fff3cf" opacity=".5"/>`));
    out.push(r(0, 530, W, 28, '#f8f7f4'), r(0, 530, W, 2, '#d5d2ca'), r(0, 556, W, 3, '#8d6d49', 'opacity=".5"'));
    open.forEach((o, i) => {
      const x = o.x - 24, y = o.y - 26, w = o.w + 48, h = o.h + 26, T = '#fafaf7';
      out.push(r(x + 4, y + 5, w, h, '#4b443a', 'opacity=".13"'), `<path fill-rule="evenodd" d="M${x} ${y}h${w}v${h}h${-w}zM${o.x} ${o.y}v${o.h}h${o.w}v${-o.h}z" fill="${T}"/>`, `<path d="M${x + 6} ${y + h}V${y + 6}H${x + w - 6}V${y + h}" fill="none" stroke="#d9d6ce" stroke-width="1.5"/>`);
      out.push(unit(d.styles[i], o.x, o.y, o.w, o.h, c.in, d.grid, true, p));
      out.push(r(x - 10, o.y + o.h, w + 20, 11, T), r(x - 10, o.y + o.h + 11, w + 20, 3, '#4b443a', 'opacity=".25"'), r(x, o.y + o.h + 14, w, 17, T), r(x, o.y + o.h + 30, w, 1.5, '#d0ccc2'));
    });
  }
  open.forEach((o, i) => out.push(`<rect class="hit" data-hit="${i}" x="${o.x - 26}" y="${o.y - 34}" width="${o.w + 52}" height="${o.h + 62}" fill="transparent"${ring === i ? ' stroke="currentColor" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"' : ''}/>`));
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${out.join('')}</svg>`;
}

/** A single style, drawn on its own. Used for the style list, form tiles and service pages. */
export function drawing(kind: string, frame = '#f4f5f3', p = 'd', grid: Grid = 'none') {
  const line = shade(frame, -0.45); let w = 200, h = 240, body = '';
  if (kind === 'bay-bow') {
    w = 300; const f = shade(frame, -0.06), sky = `url(#${p}g)`;
    body = `<path d="M8 20 70 8h160l62 12v12H8Z" fill="${shade(frame, -0.5)}"/><path d="M14 32 74 26V204L14 214Z" fill="${shade(frame, -0.14)}"/><path d="M24 46 64 41V188L24 195Z" fill="${sky}"/><path d="M74 26H226V204H74Z" fill="${frame}"/><path d="M86 40H214V190H86Z" fill="${sky}"/><path d="M226 26 286 32V214L226 204Z" fill="${shade(frame, -0.2)}"/><path d="M236 41 276 46V195L236 188Z" fill="${sky}"/><path d="M8 214 74 204H226L292 214V224H8Z" fill="${f}"/><path d="M30 224H270L236 238H64Z" fill="${shade(frame, -0.3)}"/><path d="M86 130 170 40H200L86 164Z" fill="#fff" opacity=".13"/><path d="M14 32V214M74 26V204M226 26V204M286 32V214M8 224H292" stroke="${line}" fill="none"/>`;
  } else if (kind === 'patio') { w = 224; body = r(0, 0, w, 236, line) + unit('sliding', 2, 2, w - 4, 230, frame, grid, false, p) + r(w / 2 + 7, 104, 5, 44, shade(frame, -0.62), 'rx="2.5"') + r(-6, 232, w + 12, 8, shade(frame, -0.4)); }
  else if (kind === 'entry') {
    const d = 'var(--primary)'; body = r(24, 0, 152, 240, shade(frame, -0.03)) + r(40, 14, 86, 220, d) + r(132, 14, 30, 220, `url(#${p}g)`) + r(132, 86, 30, 4, frame) + r(132, 160, 30, 4, frame) + r(52, 28, 62, 62, `url(#${p}g)`) + r(81, 28, 4, 62, frame) + `<path d="M52 104h28v48H52zM86 104h28v48H86zM52 164h28v56H52zM86 164h28v56H86z" fill="none" stroke="${shade(d, -0.4)}" stroke-width="2"/><circle cx="117" cy="128" r="4.5" fill="#d9c48a"/>` + r(18, 234, 164, 6, shade(frame, -0.4)) + `<path d="M24 240V.5h152V240" fill="none" stroke="${line}"/>`;
  } else { if (kind === 'casement' || kind === 'sliding' || kind === 'picture') w = 260; body = r(0, 0, w, 240, line) + unit(kind as Sash, 1, 1, w - 2, 238, frame, grid, false, p); }
  return `<svg viewBox="${-(320 - w) / 2} -12 320 264" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defs(p)}</defs>${body}</svg>`;
}

type Named = { id: string; label: string; hex?: string }[];
/** Plain-English line used under the wall and in the quote form. */
export function describe(d: Design, o: { sashes: Named; grids: Named; outside: Named; inside: Named; trim: Named; siding: Named }) {
  const l = (list: Named, id: string) => (list.find((x) => x.id === id)?.label ?? id).toLowerCase(), s = d.styles.map((x) => l(o.sashes, x));
  const who = s[0] === s[1] && s[1] === s[2] ? `Three ${s[0]} windows` : `Left ${s[0]}, center ${s[1]}, right ${s[2]}`;
  return `${who}. ${l(o.outside, d.out)} outside, ${l(o.inside, d.in)} inside, ${d.grid === 'none' ? 'no grid' : d.grid === 'top' ? 'grid on the top only' : l(o.grids, d.grid) + ' grid'}, ${l(o.trim, d.trim)} trim, ${l(o.siding, d.siding)} siding.`.replace(/\. (\w)/g, (_, a) => '. ' + a.toUpperCase());
}
export const START: Design = { styles: ['casement', 'picture', 'casement'], out: 'black', in: 'white', grid: 'none', trim: 'white', siding: 'white', view: 'out' };
