/** Phones: the same yard from ready-made pictures, one per combination and three angles. No WebGL, so nothing to run out of memory.
 *  Remake them after changing the scene: node scripts/yard-pictures.mjs yard-base */
import type { Pick } from '../../content/yard';
import type { YardApi } from './scene';
export const pictureOf = (p: Pick, dusk: boolean, angle: number) => `/yard/p/${p.patio}-${p.planting}-${p.trees}-${dusk ? `dusk${p.lights.includes('path') ? 'p' : ''}${p.lights.includes('string') ? 's' : ''}` : 'day'}-${angle}.webp`;
export function pictureYard(stage: HTMLElement, first: Pick, firstDusk: boolean): YardApi {
  const img = stage.querySelector('img')!, move = document.createElement('div'), wall = document.createElement('div');
  move.style.cssText = 'position:absolute;inset:0;isolation:isolate;transition:transform .45s cubic-bezier(.2,.7,.2,1)'; img.replaceWith(move); move.append(img, wall);
  img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover'; wall.style.cssText = 'position:absolute;inset:0;mix-blend-mode:multiply;mask-size:cover;mask-position:center;-webkit-mask-size:cover;-webkit-mask-position:center';
  let p = first, dusk = firstDusk, angle = 1, hex = '#ffffff', job = 0;
  const load = (src: string) => { const i = new Image(); i.src = src; return i.decode(); };
  async function show() {
    const id = ++job, src = pictureOf(p, dusk, angle), mask = `/yard/p/wall-${p.planting}-${p.trees}-${angle}.webp`, color = hex, tint = color.toLowerCase() !== '#ffffff';
    try { await Promise.all([load(src), tint && load(mask)]); } catch { if (id === job) stage.dataset.missing = src; return; }
    if (id !== job) return; // a newer tap won
    img.src = src; wall.style.background = tint ? color : 'none'; wall.style.maskImage = wall.style.webkitMaskImage = tint ? `url(${mask})` : 'none'; stage.dataset.shown = src;
  }
  const turn = (d: number) => { const n = Math.max(0, Math.min(2, angle + d)); if (n !== angle) { angle = n; show(); } };
  (stage.closest('[data-viewer]') ?? stage).querySelectorAll<HTMLElement>('[data-turn]').forEach((b) => b.addEventListener('click', () => turn(Math.sign(Number(b.dataset.turn)))));
  // Swipe sideways to turn; swiping up and down still scrolls the page.
  let x = 0, on = false; stage.style.touchAction = 'pan-y'; img.draggable = false;
  stage.addEventListener('pointerdown', (e) => { on = true; x = e.clientX; }); stage.addEventListener('pointercancel', () => { on = false; });
  stage.addEventListener('pointermove', (e) => { if (on && Math.abs(e.clientX - x) > 36) { turn(e.clientX > x ? -1 : 1); x = e.clientX; on = false; } }); stage.addEventListener('pointerup', () => { on = false; });
  // Each tab leans in on the part being changed. The planting bed and the tree stand on the right, and the left angle shows them best.
  stage.addEventListener('scene:focus', (e) => {
    const [fx, fy, z] = (e as CustomEvent<number[]>).detail, right = fx > 2, s = right ? 1.22 : 1 / z, lim = (s - 1) * 50, c = (v: number) => Math.max(-lim, Math.min(lim, v));
    img.style.objectPosition = wall.style.maskPosition = right ? '100% 50%' : '50% 50%'; move.style.transform = s > 1.01 ? `translate(${c(-fx * 11.4 * s)}%,${right ? 0 : c(fy * 11.4 * s)}%) scale(${s})` : '';
    if (angle !== (right ? 0 : 1)) { angle = right ? 0 : 1; show(); }
  });
  stage.dataset.state = 'pictures'; show();
  return { set(n, d) { p = n; dusk = d; show(); }, paint(c) { hex = c; show(); }, picture: () => pictureOf(p, dusk, angle) };
}
