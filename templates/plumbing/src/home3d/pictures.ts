/** Phones: the same house from ready-made pictures, one per view and three angles. No WebGL, so nothing to run out of memory.
 *  Remake them after changing the scene: build, then node templates/plumbing/scripts/home-pictures.mjs, then build again. */
import { pictureOf, type FixtureId } from './data';
export interface PictureApi { select(id: FixtureId | null): void; zoom(on: boolean): void; shut(on: boolean): void; pins(): Record<string, [number, number]>; onFrame(fn: () => void): void; hit(): null }
export function pictureHome(stage: HTMLElement, pins: Record<string, Record<string, [number, number]>>): PictureApi {
  const img = stage.querySelector('img')!; img.draggable = false; img.decoding = 'async';
  let sel: FixtureId | null = null, near = false, shut = false, angle = 1, job = 0, now = 'all-1', frame = () => {};
  const name = () => (!near || !sel ? 'all' : sel === 'main' && shut ? 'main-shut' : sel);
  const load = (src: string) => { const i = new Image(); i.src = src; return i.decode(); };
  async function show() {
    const id = ++job, v = name(), src = pictureOf(v, angle);
    try { await load(src); } catch { if (id === job) stage.dataset.missing = src; return; }
    if (id !== job) return; // a newer tap won
    img.src = src; now = `${v}-${angle}`; stage.dataset.shown = src; frame();
  }
  const turn = (d: number) => { const n = Math.max(0, Math.min(2, angle + d)); if (n !== angle) { angle = n; show(); } };
  (stage.closest('[data-viewer]') ?? stage).querySelectorAll<HTMLElement>('[data-turn]').forEach((b) => b.addEventListener('click', () => turn(Math.sign(Number(b.dataset.turn)))));
  // Swipe sideways to turn; up and down still scrolls the page.
  let x = 0, on = false; stage.style.touchAction = 'pan-y';
  stage.addEventListener('pointerdown', (e) => { on = true; x = e.clientX; }); stage.addEventListener('pointercancel', () => { on = false; }); stage.addEventListener('pointerup', () => { on = false; });
  stage.addEventListener('pointermove', (e) => { if (on && Math.abs(e.clientX - x) > 36) { turn(e.clientX > x ? -1 : 1); x = e.clientX; on = false; } });
  stage.dataset.state = 'pictures'; show();
  return { select(id) { sel = id; if (id !== 'main') shut = false; show(); }, zoom(on) { if (on !== near) { near = on; show(); } }, shut(v) { shut = v; show(); }, pins: () => pins[now] ?? {}, onFrame(fn) { frame = fn; }, hit: () => null };
}
