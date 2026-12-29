/** Phone only: one group of options at a time, picked from a row of tabs. Larger screens show every group and hide the tabs. */
// Where the camera looks for each tab: right, up, zoom (below 1 is closer).
const LOOK: Record<string, number[]> = { patio: [-0.2, -0.75, 0.74], planting: [2.7, -0.55, 0.72], trees: [2.2, 0.1, 1], lights: [0, -0.35, 0.92] };
const phone = matchMedia('(max-width:760px)');
document.querySelectorAll<HTMLElement>('[data-y3-tabs]').forEach((bar) => {
  const root = bar.closest('.y3')!, tabs = [...bar.querySelectorAll<HTMLButtonElement>('button')], sets = [...root.querySelectorAll<HTMLElement>('[data-set]')];
  const stage = root.querySelector<HTMLElement>('[data-scene]')!; let now = '';
  const look = () => stage.dispatchEvent(new CustomEvent('scene:focus', { detail: (phone.matches && LOOK[now]) || [0, 0, 1] }));
  phone.addEventListener('change', look); new MutationObserver(look).observe(stage, { attributeFilter: ['data-state'] });
  const open = (key: string) => { now = key; look(); tabs.forEach((t) => { const on = t.dataset.key === key; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; }); sets.forEach((s) => s.classList.toggle('on', s.dataset.set === key)); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => open(t.dataset.key!)); t.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; open(n.dataset.key!); n.focus(); }); });
  open(tabs[0].dataset.key!);
});
