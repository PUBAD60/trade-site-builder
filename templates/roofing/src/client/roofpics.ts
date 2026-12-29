/** Phones: the same house from ready-made pictures, one per roof, color and wall, from three angles. No WebGL, so nothing to crash or stall.
 *  Remake them after changing the house or the colors: build, then node templates/roofing/scripts/roof-pictures.mjs (run it until it says "all made"), then build again. */
import type { HouseApi, Layer } from './house';
interface Visual { materials: { value: string; colors: { hex: string }[] }[]; walls: { hex: string }[] }
type Pins = Record<string, Record<string, [number, number]>>;
export const ANGLES = 3;
export const colorPic = (mat: string, color: number, wall: number, angle: number) => `/tool/p/c-${mat}-${color}-${wall}-${angle}.webp`;
export const layerPic = (layer: string | null, angle: number) => `/tool/p/l-${layer ?? 'none'}-${angle}.webp`;

export function pictureHouse(el: HTMLElement, v: Visual, pinEls: Partial<Record<Layer, HTMLElement>>, start: { material: string; hex: string; wallHex: string }): HouseApi {
  const img = el.querySelector<HTMLImageElement>('img')!; img.draggable = false;
  const idx = (list: { hex: string }[], hex: string) => Math.max(0, list.findIndex((c) => c.hex.toLowerCase() === hex.toLowerCase()));
  let mat = start.material, color = idx(v.materials.find((m) => m.value === mat)!.colors, start.hex), wall = idx(v.walls, start.wallHex), angle = 1, mode: 'color' | 'layers' = 'color', picked: Layer | null = null, job = 0, pins: Pins | null = null, near = false;
  const load = (src: string) => { const i = new Image(); i.src = src; return i.decode(); };
  fetch('/tool/p/pins.json').then((r) => r.json()).then((p) => { pins = p; place(); }).catch(() => {});
  function place() {
    for (const [k, pin] of Object.entries(pinEls)) { const at = pins?.[`${picked ?? 'none'}-${angle}`]?.[k]; if (!pin || !at) continue; pin.style.left = '0'; pin.style.top = '0'; pin.style.transform = `translate(${(at[0] / 100) * el.clientWidth}px,${(at[1] / 100) * el.clientHeight}px) translate(-50%,-50%)`; }
  }
  new ResizeObserver(place).observe(el);
  async function show() {
    if (!near) return; const id = ++job, src = mode === 'layers' ? layerPic(picked, angle) : colorPic(mat, color, wall, angle);
    try { await load(src); } catch { if (id === job) el.dataset.missing = src; return; }
    if (id !== job) return; // a newer tap won
    img.src = src; el.dataset.shown = src; el.style.setProperty('--open', mode === 'layers' ? '1' : '0'); place();
  }
  const turn = (d: number) => { const n = Math.max(0, Math.min(ANGLES - 1, angle + Math.sign(d))); if (n !== angle) { angle = n; show(); } };
  (el.closest('[data-viewer]') ?? el).querySelectorAll<HTMLElement>('[data-turn]').forEach((b) => b.addEventListener('click', () => turn(Number(b.dataset.turn))));
  // Swipe sideways to turn; swiping up and down still scrolls the page.
  let x = 0, on = false; el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', (e) => { on = true; x = e.clientX; }); el.addEventListener('pointercancel', () => { on = false; }); el.addEventListener('pointerup', () => { on = false; });
  el.addEventListener('pointermove', (e) => { if (on && Math.abs(e.clientX - x) > 36) { turn(e.clientX > x ? -1 : 1); x = e.clientX; on = false; } });
  el.dataset.state = 'pictures';
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); near = true; show(); } }, { rootMargin: '400px' }); io.observe(el);
  return {
    roof(m, hex) { const list = v.materials.find((o) => o.value === m); if (!list) return; mat = m; color = idx(list.colors, hex); show(); },
    walls(_kind, hex) { wall = idx(v.walls, hex); show(); },
    mode(m) { if (m === mode) return; mode = m; if (m === 'color') picked = null; show(); },
    pick(l) { picked = l; show(); },
  };
}
