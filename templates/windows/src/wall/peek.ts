/** The home page wall: the options panel drives one view, live 3D on computers or ready-made pictures of it on phones. */
import { describe, type Design, type Sash, type Hex } from '../lib/wall';
import { priceMix, range, jobFor, usd } from '../lib/price';
import { startWall, type WallView } from './shared';
function init(root: HTMLElement) {
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const { o, est, min, start } = JSON.parse($('[data-json]').textContent!);
  const stage = $('[data-stage]'), form = $<HTMLFormElement>('[data-controls]'), bOpen = $<HTMLButtonElement>('[data-open]');
  let d: Design = start, which: 'all' | 0 | 1 | 2 = 'all', open = false, view: WallView | null = null;
  try { const s = JSON.parse(sessionStorage.getItem('wall-design') ?? 'null'); const has = (l: any[], id: string) => l.some((x) => x.id === id); if (s && s.styles?.length === 3 && s.styles.every((x: string) => has(o.sashes, x)) && has(o.outside, s.out) && has(o.inside, s.in) && has(o.trim, s.trim) && has(o.siding, s.siding) && has(o.grids, s.grid)) d = { ...s, view: 'out' }; } catch { /* storage blocked: start fresh */ }
  const hex = (l: any[], id: string) => l.find((x) => x.id === id).hex as string;
  const colors = (): Hex => ({ out: hex(o.outside, d.out), in: hex(o.inside, d.in), trim: hex(o.trim, d.trim), siding: hex(o.siding, d.siding) });
  function render() {
    view?.set(d, colors(), open);
    $('[data-sum]').textContent = describe(d, o);
    const mix: Record<string, number> = {}; d.styles.forEach((s) => { mix[jobFor(s)] = (mix[jobFor(s)] ?? 0) + 1; });
    const cost = priceMix(est, min, mix, { material: 'vinyl', install: 'insert' });
    $('[data-price]').textContent = `Three like these, installed: ${range(cost)} in vinyl.${cost.hitMinimum ? ` ${usd(min)} is our minimum for a crew visit.` : ''}`;
    const shown = which === 'all' ? (new Set(d.styles).size === 1 ? d.styles[0] : null) : d.styles[which];
    form.querySelectorAll<HTMLInputElement>('input').forEach((i) => { i.checked = i.name === 'which' ? i.value === String(which) : i.name === 'style' ? i.value === shown : (d as any)[i.name] === i.value; });
    const sash = o.sashes.find((s: any) => s.id === shown);
    $('[data-opens]').textContent = sash ? sash.opens : '';
    root.querySelectorAll<HTMLElement>('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === d.view)));
    const fixed = d.styles.every((s) => s === 'picture');
    bOpen.disabled = fixed; bOpen.textContent = fixed ? 'Picture windows stay shut' : open ? 'Close the windows' : 'Open the windows'; bOpen.setAttribute('aria-pressed', String(open && !fixed));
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
  root.querySelectorAll<HTMLElement>('[data-view]').forEach((b) => b.addEventListener('click', () => { d = { ...d, view: b.dataset.view as 'out' | 'in' }; render(); }));
  bOpen.addEventListener('click', () => { open = !open; render(); });
  $('[data-add]').addEventListener('click', save);
  render();
  // Start when the section comes near: live 3D needs the GPU, so it waits until the visitor is close.
  new IntersectionObserver(([e], io) => { if (!e.isIntersecting) return; io.disconnect(); startWall(stage, d, colors(), open).then((v) => { view = v; (root as any).wall = v; if (v) render(); }).catch(() => { stage.dataset.state = 'failed'; }); }, { rootMargin: '400px' }).observe(root);
}
document.querySelectorAll<HTMLElement>('[data-wall]').forEach(init);
