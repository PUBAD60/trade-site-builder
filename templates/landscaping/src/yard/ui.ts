import type { Pick } from '../../content/yard';
import type { YardApi } from './scene';
import { same, savePlan, scopeLines, startYard } from './shared';
const root = document.querySelector<HTMLElement>('[data-yard]')!;
const cfg = JSON.parse(root.dataset.yard!), stage = root.querySelector<HTMLElement>('[data-scene]')!, img = stage.querySelector('img')!;
const all = <T extends HTMLInputElement>(n: string) => [...root.querySelectorAll<T>(`[name="yard-${n}"]`)];
const val = (n: string) => all(n).find((i) => i.checked)?.value ?? '';
const find = (k: string, id: string) => cfg[k].find((o: any) => o.id === id);
let api: YardApi | null = null;
const pick = (): Pick => ({ patio: val('patio'), planting: val('planting'), trees: val('trees'), lights: all('lights').filter((i) => i.checked).map((i) => i.value) });
const dusk = () => val('time') === 'dusk';
const lines = (p: Pick) => scopeLines(cfg, p);
let shown = 'lowwater';
function update(say = true) {
  const p = pick(), list = lines(p), hit = cfg.presets.find((x: any) => same(x.pick, p));
  all('preset').forEach((i) => { i.checked = i.value === hit?.id; });
  if (hit) shown = hit.id;
  root.querySelector('[data-scope]')!.replaceChildren(...list.map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
  // Still picture for browsers without WebGL: the nearest preset at the chosen time of day.
  const near = hit?.id ?? cfg.presets.find((x: any) => x.pick.patio === p.patio)?.id ?? shown;
  if (!api) img.src = `/yard/${near}-${dusk() ? 'dusk' : 'day'}.webp`;
  api?.set(p, dusk());
  if (say) root.querySelector('[data-say]')!.textContent = `Scope list updated, ${list.length} items.`;
}
root.addEventListener('change', (e) => {
  const i = e.target as HTMLInputElement;
  if (i.name === 'yard-preset') {
    const p = find('presets', i.value).pick as Pick;
    for (const k of ['patio', 'planting', 'trees'] as const) all(k).forEach((r) => { r.checked = r.value === p[k]; });
    all('lights').forEach((c) => { c.checked = p.lights.includes(c.value); });
    all('time').forEach((r) => { r.checked = r.value === (i.value === 'evening' ? 'dusk' : 'day'); });
  }
  // Lights are only worth seeing after sunset.
  if (i.name === 'yard-lights' && i.checked) all('time').forEach((r) => { r.checked = r.value === 'dusk'; });
  update();
});
root.querySelector('form')!.addEventListener('submit', (e) => e.preventDefault());
root.querySelector<HTMLAnchorElement>('[data-use]')!.addEventListener('click', (e) => {
  try { savePlan(cfg, pick(), api?.picture() ?? new URL(img.src).pathname); e.preventDefault(); location.href = `${root.dataset.href}?plan=yard&job=design&start=job`; } catch { /* the plain link still works */ }
});
update(false);
startYard(stage, pick, dusk).then((a) => {
  api = a; if (!a) return;
  a.set(pick(), dusk(), true);
  if (import.meta.env.DEV) (window as any).__yard = a;
});
