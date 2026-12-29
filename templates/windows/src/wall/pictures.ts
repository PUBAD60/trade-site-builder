/** Phones: the 3D wall as ready-made pictures. Each window is cut from the picture of its own style, then the frame, trim and siding colors are painted onto the parts the picture marks. */
import type { Design, Hex } from '../lib/wall';
import { ANGLES, CODE, pictureOf, type WallView } from './shared';
type Splits = Record<string, [number, number][]>;
export function pictureWall(stage: HTMLElement, d0: Design, c0: Hex, open0: boolean): WallView {
  const img = stage.querySelector('img'), cv = document.createElement('canvas'); cv.className = 'wp-pic'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Picture of the wall. Swipe or use the arrows to see it from another side.');
  const cx = cv.getContext('2d', { willReadFrequently: true })!; let d = d0, c = c0, open = open0, angle = 1, job = 0, splits: Splits | null = null; const cache = new Map<string, Promise<ImageData>>();
  const pixels = (src: string) => { let p = cache.get(src); if (!p) { p = new Promise<ImageData>((ok, no) => { const i = new Image(); i.onload = () => { const k = document.createElement('canvas'); k.width = i.naturalWidth; k.height = i.naturalHeight; const g = k.getContext('2d', { willReadFrequently: true })!; g.drawImage(i, 0, 0); ok(g.getImageData(0, 0, k.width, k.height)); }; i.onerror = () => no(new Error(src)); i.src = src; }); cache.set(src, p); p.catch(() => cache.delete(src)); } return p; };
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 236);
  async function show() {
    const id = ++job, side = d.view, key = `${side}-${angle}`;
    try {
      splits ??= await fetch('/wall/p/splits.json').then((r) => r.json());
      const srcs = d.styles.map((s) => pictureOf(side, angle, s, d.grid, open)), all = await Promise.all([...new Set(srcs)].map(async (s) => [s, await pixels(s)] as const)), by = new Map(all);
      if (id !== job) return;
      const base = by.get(srcs[0])!, W = base.width, H = base.height, out = new ImageData(W, H), o = out.data, line = [...splits![key]].sort((a, b) => a[0] - b[0]);
      // The pictures from the inside are mirrored: the left window outside is on the right inside.
      const order = side === 'in' ? [2, 1, 0] : [0, 1, 2], px = order.map((n) => by.get(srcs[n])!.data);
      const col = [rgb(c.siding), rgb(c.trim), rgb(c.out), rgb(c.in)];
      for (let y = 0; y < H; y++) {
        const f = y / (H - 1), b0 = (line[0][0] + (line[0][1] - line[0][0]) * f) * W, b1 = (line[1][0] + (line[1][1] - line[1][0]) * f) * W;
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4, s = px[x < b0 ? 0 : x < b1 ? 1 : 2], a = s[i + 3], k = a === CODE.siding ? col[0] : a === CODE.trim ? col[1] : a === CODE.out ? col[2] : a === CODE.in ? col[3] : null;
          if (k) { o[i] = Math.min(255, s[i] * k[0]); o[i + 1] = Math.min(255, s[i + 1] * k[1]); o[i + 2] = Math.min(255, s[i + 2] * k[2]); } else { o[i] = s[i]; o[i + 1] = s[i + 1]; o[i + 2] = s[i + 2]; }
          o[i + 3] = 255;
        }
      }
      if (cv.width !== W) { cv.width = W; cv.height = H; }
      cx.putImageData(out, 0, 0); if (!cv.isConnected) { img?.replaceWith(cv); if (!img) stage.prepend(cv); }
      stage.dataset.shown = srcs.join(' '); delete stage.dataset.missing;
      // Warm the next angle so a swipe feels instant.
      d.styles.forEach((s) => { const n = (angle + 1) % ANGLES; pixels(pictureOf(side, n, s, d.grid, open)).catch(() => {}); });
    } catch (e) { if (id === job) stage.dataset.missing = String((e as Error).message); }
  }
  const turn = (dir: number) => { const n = Math.max(0, Math.min(ANGLES - 1, angle + dir)); if (n === angle) { angle = dir > 0 ? 0 : ANGLES - 1; } else angle = n; show(); };
  (stage.closest('[data-viewer]') ?? stage).querySelectorAll<HTMLElement>('[data-turn]').forEach((b) => b.addEventListener('click', () => turn(Math.sign(Number(b.dataset.turn)))));
  let x = 0, on = false; stage.style.touchAction = 'pan-y';
  stage.addEventListener('pointerdown', (e) => { on = true; x = e.clientX; }); stage.addEventListener('pointercancel', () => { on = false; }); stage.addEventListener('pointerup', () => { on = false; });
  stage.addEventListener('pointermove', (e) => { if (on && Math.abs(e.clientX - x) > 36) { turn(e.clientX > x ? -1 : 1); on = false; } });
  stage.dataset.state = 'pictures'; show();
  return { set(nd, nc, no) { d = nd; c = nc; open = no; show(); } };
}
