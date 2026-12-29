/** Phones: the same room from ready-made pictures, one per combination and two angles. No WebGL, so nothing to run out of memory.
 *  Remake them after changing the scene: build, then node qa-out/electrical-pictures.mjs, then build again. */
import { pictureOf, type Room } from './shared';
import type { RoomApi } from './scene';
export function pictureRoom(stage: HTMLElement, first: Room): RoomApi {
  const img = stage.querySelector('img')!; img.draggable = false; img.loading = 'eager';
  let r = first, angle = 1, job = 0;
  const load = (src: string) => { const i = new Image(); i.src = src; return i.decode(); };
  async function show() {
    const id = ++job, src = pictureOf(r, angle);
    try { await load(src); } catch { if (id === job) stage.dataset.missing = src; return; }
    if (id === job) { img.src = src; stage.dataset.shown = src; }
  }
  // Two angles: every arrow and swipe flips to the other one, so a tap never does nothing.
  const turn = (d: number) => { if (d) { angle = 1 - angle; show(); } };
  (stage.closest('[data-viewer]') ?? stage).querySelectorAll<HTMLElement>('[data-turn]').forEach((b) => b.addEventListener('click', () => turn(Math.sign(Number(b.dataset.turn)))));
  // Swipe sideways to turn; swiping up and down still scrolls the page.
  let x = 0, on = false; stage.style.touchAction = 'pan-y';
  stage.addEventListener('pointerdown', (e) => { on = true; x = e.clientX; }); stage.addEventListener('pointercancel', () => { on = false; }); stage.addEventListener('pointerup', () => { on = false; });
  stage.addEventListener('pointermove', (e) => { if (on && Math.abs(e.clientX - x) > 36) { turn(e.clientX > x ? -1 : 1); on = false; } });
  stage.dataset.state = 'pictures'; show();
  return { set(n) { r = n; show(); }, picture: () => pictureOf(r, angle) };
}
