/** Phone only: one group of options at a time, picked from a row of tabs. Larger screens show every group and hide the tabs. */
document.querySelectorAll<HTMLElement>('[data-y3-tabs]').forEach((bar) => {
  const root = bar.closest('.y3')!, tabs = [...bar.querySelectorAll<HTMLButtonElement>('button')], sets = [...root.querySelectorAll<HTMLElement>('[data-set]')];
  const open = (key: string) => { tabs.forEach((t) => { const on = t.dataset.key === key; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; }); sets.forEach((s) => s.classList.toggle('on', s.dataset.set === key)); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => open(t.dataset.key!)); t.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; open(n.dataset.key!); n.focus(); }); });
  open(tabs[0].dataset.key!);
});
