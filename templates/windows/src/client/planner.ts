import { awake } from '@core/client/wake';
import { wall, describe, type Design, type Sash, type Hex } from '../lib/wall';
import { priceMix, range, jobFor, usd } from '../lib/price';
type Three = { set(d: Design, c: Hex, open: boolean): void };
function init(root: HTMLElement) {
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const { o, est, min, start } = JSON.parse($('[data-json]').textContent!);
  const draw = $('[data-draw]'), three = $('[data-three]'), load = $('[data-load]'), form = $<HTMLFormElement>('[data-controls]'), b3 = $<HTMLButtonElement>('[data-3d]'), bOpen = $<HTMLButtonElement>('[data-open]'), turns = $('[data-turns]');
  let d: Design = start, which: 'all' | 0 | 1 | 2 = 'all', open = false, api: Three | null = null, live = false;
  try { const s = JSON.parse(sessionStorage.getItem('wall-design') ?? 'null'); const has = (l: any[], id: string) => l.some((x) => x.id === id); if (s && s.styles?.length === 3 && s.styles.every((x: string) => has(o.sashes, x)) && has(o.outside, s.out) && has(o.inside, s.in) && has(o.trim, s.trim) && has(o.siding, s.siding) && has(o.grids, s.grid)) d = { ...s, view: 'out' }; } catch { /* storage blocked: start fresh */ }
  const hex = (l: any[], id: string) => l.find((x) => x.id === id).hex as string;
  const colors = (): Hex => ({ out: hex(o.outside, d.out), in: hex(o.inside, d.in), trim: hex(o.trim, d.trim), siding: hex(o.siding, d.siding) });
  const uid = 'w' + Math.random().toString(36).slice(2, 6);
  function render() {
    draw.innerHTML = wall(d, colors(), uid, which === 'all' ? null : which); if (live) api?.set(d, colors(), open);
    $('[data-sum]').textContent = describe(d, o);
    const mix: Record<string, number> = {}; d.styles.forEach((s) => { mix[jobFor(s)] = (mix[jobFor(s)] ?? 0) + 1; });
    const cost = priceMix(est, min, mix, { material: 'vinyl', install: 'insert' });
    $('[data-price]').textContent = `Three like these, installed: ${range(cost)} in vinyl.${cost.hitMinimum ? ` ${usd(min)} is our minimum for a crew visit.` : ''}`;
    const shown = which === 'all' ? (new Set(d.styles).size === 1 ? d.styles[0] : null) : d.styles[which];
    form.querySelectorAll<HTMLInputElement>('input').forEach((i) => { i.checked = i.name === 'which' ? i.value === String(which) : i.name === 'style' ? i.value === shown : (d as any)[i.name] === i.value; });
    const sash = o.sashes.find((s: any) => s.id === shown);
    $('[data-opens]').textContent = sash ? sash.opens : 'Pick an opening above, or tap one on the wall.';
    root.querySelectorAll<HTMLElement>('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === d.view)));
    const fixed = d.styles.every((s) => s === 'picture');
    bOpen.disabled = fixed; bOpen.textContent = fixed ? 'Picture windows stay shut' : open ? 'Close the windows' : 'Open the windows'; bOpen.setAttribute('aria-pressed', String(open && !fixed));
    draw.classList.toggle('is-open', open);
  }
  const save = () => { try { sessionStorage.setItem('wall-design', JSON.stringify(d)); } catch { /* fine */ } };
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('change', (e) => {
    const i = e.target as HTMLInputElement;
    if (i.name === 'which') which = i.value === 'all' ? 'all' : (Number(i.value) as 0 | 1 | 2);
    else if (i.name === 'style') d = { ...d, styles: d.styles.map((s, n) => (which === 'all' || which === n ? (i.value as Sash) : s)) as Design['styles'] };
    else { d = { ...d, [i.name]: i.value }; if (i.name === 'in') d.view = 'in'; if (['out', 'trim', 'siding'].includes(i.name)) d.view = 'out'; }
    save(); render();
  });
  draw.addEventListener('click', (e) => { const h = (e.target as Element).closest<SVGElement>('[data-hit]'); if (!h) return; const n = Number(h.dataset.hit), i = n as 0 | 1 | 2; which = which === i ? 'all' : i; render(); });
  root.querySelectorAll<HTMLElement>('[data-view]').forEach((b) => b.addEventListener('click', () => { d = { ...d, view: b.dataset.view as 'out' | 'in' }; render(); }));
  bOpen.addEventListener('click', () => { open = !open; render(); });
  $('[data-add]').addEventListener('click', save);
  // Phones never start WebGL: on a slowed phone the 3D wall blocked the page for over 3 seconds. The drawing shows every choice there.
  const phone = matchMedia('(max-width:760px)'); b3.hidden = phone.matches; phone.addEventListener('change', () => { b3.hidden = phone.matches; });
  const show = (on: boolean) => { live = on; three.hidden = !on; turns.hidden = !on; draw.style.visibility = on ? 'hidden' : ''; b3.textContent = on ? 'Back to the drawing' : 'See it in 3D'; if (on) api?.set(d, colors(), open); };
  // No 3D on this device: show a finished picture of the model instead. The drawing keeps the visitor's own choices.
  let pic: HTMLImageElement | null = null;
  const still = (on = true) => {
    if (!pic) { pic = new Image(1280, 683); pic.src = '/planner-3d.webp'; pic.alt = 'Example in 3D: black casement windows with a colonial grid, white trim and mist blue siding'; three.replaceChildren(pic); three.removeAttribute('role'); three.removeAttribute('aria-label'); }
    three.hidden = !on; load.hidden = !on; draw.style.visibility = on ? 'hidden' : ''; b3.textContent = on ? 'Back to the drawing' : 'See a 3D example';
    load.textContent = 'This device cannot turn the wall in 3D. This picture is one example. The drawing shows your own choices.';
  };
  let auto = false; // set when the computer started the 3D by itself: if that fails, the drawing just stays
  b3.addEventListener('click', async () => {
    const quiet = auto; auto = false;
    if (pic) return still(three.hidden);
    if (live) return show(false); if (api) return show(true);
    b3.disabled = true; load.hidden = false; load.textContent = 'Building the 3D wall…'; three.hidden = false;
    try { const m = await import('./wall3d'); api = await m.mount(three, d, colors(), open); } catch { api = null; }
    b3.disabled = false;
    if (api) { load.hidden = true; show(true); three.querySelector('canvas')?.addEventListener('webglcontextlost', () => { api = null; show(false); }); }
    else if (quiet) { three.hidden = true; load.hidden = true; three.replaceChildren(); }
    else { still(); }
  });
  render();
  // On a computer the real 3D wall loads by itself when it comes near. On a phone it stays a tap away.
  if (matchMedia('(min-width:1000px) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); ('hero' in root.dataset ? awake() : Promise.resolve()).then(() => { if (!live && !api) { auto = true; b3.click(); } }); } }, { rootMargin: '300px' }).observe(root);
}
document.querySelectorAll<HTMLElement>('[data-planner]').forEach(init);
