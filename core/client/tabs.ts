/** Tabs over groups of controls: <div data-tabset> holds elements with data-tab="Label"; the buttons go into [data-tabs]. */
document.querySelectorAll<HTMLElement>('[data-tabset]').forEach((r) => {
  const bar = r.querySelector<HTMLElement>('[data-tabs]')!, tabs = [...r.querySelectorAll<HTMLElement>('[data-tab]')];
  const pick = (n: number) => { tabs.forEach((t, i) => t.classList.toggle('on', i === n)); [...bar.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); };
  bar.replaceChildren(...tabs.map((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t.dataset.tab!; b.addEventListener('click', () => { pick(i); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); return b; }));
  pick(0);
});
