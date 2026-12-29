/** Small additions round the shared quote form: carry answers in, move past filled questions, go to the thank-you page. */
// The quote section's own form: on the home page the hero form comes first.
const form = document.querySelector<HTMLFormElement>('.quote form[data-quote]') ?? document.querySelector<HTMLFormElement>('form[data-quote]:not(.qf-hero)');
if (form) {
  const step = (id: string) => form.querySelector<HTMLFieldSetElement>(`[data-step="${id}"]`);
  const set = (id: string, value: string | string[]) => document.dispatchEvent(new CustomEvent('quote:set', { detail: { id, value } }));
  const enter = (s: HTMLElement) => s.querySelector('input:checked')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  const skip = new Set<string>(); let now = '';
  // A single-choice question that is already answered needs a way forward.
  const keep = (id: string) => {
    form.querySelectorAll('[data-keep]').forEach((b) => b.remove()); const s = step(id);
    if (s?.dataset.type !== 'choice' || !s.querySelector('input:checked')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'qf-next'; b.dataset.keep = ''; b.textContent = 'Continue'; b.addEventListener('click', () => enter(s)); s.append(b);
  };
  const advance = () => { const s = step(now); if (!s || !skip.has(now) || s.hidden) return; skip.delete(now); s.dataset.type === 'choice' ? enter(s) : s.querySelector<HTMLElement>('[data-next]')?.click(); };
  document.addEventListener('quote:step', (e) => { now = (e as CustomEvent).detail.id; keep(now); if (skip.has(now)) queueMicrotask(advance); });
  document.addEventListener('quote:change', (e) => { const id = (e as CustomEvent).detail.id; if (id === now) setTimeout(() => keep(now), 200); });
  document.addEventListener('quote:fill', (e) => {
    // Start again from the first question, so the new answers are the ones that count.
    const back = form.querySelector<HTMLElement>('[data-back]')!; for (let i = 0; i < 20 && back.style.visibility !== 'hidden'; i++) back.click();
    const d = (e as CustomEvent).detail as Record<string, string | string[]>; for (const [id, v] of Object.entries(d)) set(id, v);
    for (const id of ['pest', 'where', 'termite_why']) if (d[id]) skip.add(id); now = 'pest'; advance();
  });
  document.addEventListener('quote:done', () => { location.href = '/thank-you/'; });
  // Arriving from a plan or the house check: show what was picked, keep it in the notes, and do not ask twice.
  const url = new URLSearchParams(location.search), sec = form.closest<HTMLElement>('.quote')!, label = (k: string, id: string) => JSON.parse(sec.dataset[k]!)[url.get(id) ?? ''] as string | undefined;
  const plan = label('plans', 'visit'), size = label('sizes', 'size'), picked = plan ? [plan, size, url.get('mosquito') && 'mosquito treatment'].filter(Boolean).join(', ') : '';
  if (picked) { const p = sec.querySelector<HTMLElement>('[data-pick]')!; p.textContent = `You picked: ${picked}`; p.hidden = false; skip.add('visit'); if (size) skip.add('size'); }
  const notes = [picked && `Picked: ${picked}.`, url.get('notes')?.slice(0, 400)].filter(Boolean).join(' '); if (notes) setTimeout(() => { set('notes', notes); });
  // Keep the question in view. After a long list on a phone, the next one would open above the screen.
  let used = false; form.addEventListener('pointerdown', () => { used = true; }); form.addEventListener('keydown', () => { used = true; });
  const follow = () => { if (!used) return; const head = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0, top = form.getBoundingClientRect().top; if (top < head || top > innerHeight * 0.6) scrollBy({ top: top - Math.max(head, 0) - 20, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  document.addEventListener('quote:step', follow);
  const stop = form.querySelector<HTMLElement>('[data-stopbox]')!;
  new MutationObserver(() => { if (stop.hidden) return; if (form.querySelector('[name=animal][value=bat]:checked') && !stop.querySelector('a')) { const a = document.createElement('a'); a.href = '/urgent/#bats'; a.className = 'qf-call'; a.textContent = 'Who to call and what to do'; stop.append(a); } follow(); }).observe(stop, { attributes: true, attributeFilter: ['hidden'] });
  const file = form.querySelector<HTMLInputElement>('.qf-file'); file?.addEventListener('change', () => {
    if ((file.files?.length ?? 0) <= 3) return; file.value = ''; const p = file.closest('fieldset')!.querySelector<HTMLElement>('[data-error]')!; p.textContent = 'Three photos at most, please.'; p.hidden = false;
  });
  setTimeout(() => { const s = form.querySelector<HTMLElement>('[data-step]:not([hidden])'); if (s) { now = s.dataset.step!; keep(now); } });
}
