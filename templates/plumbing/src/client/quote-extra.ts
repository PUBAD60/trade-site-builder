/** Adds to the shared form: jump past answers we already have, and the thank-you page. */
// Not the hero form: on the home page it comes first, and these additions belong to the main quote form.
const form = document.querySelector<HTMLFormElement>('form[data-quote]:not(.qf-hero)') ?? document.querySelector<HTMLFormElement>('form[data-quote]');
export type Answers = Record<string, string>;
const step = (id: string) => form!.querySelector<HTMLFieldSetElement>(`[data-step="${id}"]`);
const picked = (s: HTMLElement | null) => s?.querySelector<HTMLInputElement>('input[type=radio]:checked, input[type=checkbox]:checked');
const go = (s: HTMLElement) => s.querySelector<HTMLButtonElement>('[data-next]')?.click();
let skip = new Set<string>();
const onStep = (id: string) => { const s = step(id); if (s && skip.has(id) && picked(s)) { skip.delete(id); go(s); } };
export function prefill(a: Answers) {
  if (!form) return;
  skip.clear();
  const back = form.querySelector<HTMLButtonElement>('[data-back]')!;
  for (let i = 0; i < 20 && back.style.visibility !== 'hidden'; i++) back.click();
  for (const [id, value] of Object.entries(a)) document.dispatchEvent(new CustomEvent('quote:set', { detail: { id, value } }));
  skip = new Set(Object.keys(a).filter((k) => k !== 'notes'));
  onStep('problem');
}
if (form) {
  document.addEventListener('quote:step', (e) => onStep((e as CustomEvent).detail.id));
  // A ZIP outside the area can still be sent, but say so before the last step.
  const zips = form.closest<HTMLElement>('[data-zips]')?.dataset.zips?.split(' ') ?? [];
  const far = document.createElement('p'); far.className = 'qf-far'; far.hidden = true; far.textContent = 'That ZIP is outside our usual area. Send this anyway and we will tell you if we can come.';
  step('contact')?.querySelector('legend')?.after(far);
  document.addEventListener('quote:step', (e) => { if ((e as CustomEvent).detail.id === 'contact') far.hidden = zips.includes(step('zip')?.querySelector('input')?.value.trim() ?? ''); });
  if (!('demo' in form.dataset)) document.addEventListener('quote:done', () => { location.href = '/thank-you/'; });
  const q = new URLSearchParams(location.search);
  if (q.has('problem') && form.querySelector(`[data-step=problem] input[value="${CSS.escape(q.get('problem')!)}"]:not([data-stop])`)) addEventListener('DOMContentLoaded', () => {
    const a: Answers = {}; for (const k of ['problem', 'where', 'toilet_what', 'timing']) if (q.has(k)) a[k] = q.get(k)!;
    if (q.has('note')) a.notes = q.get('note')!.slice(0, 300);
    prefill(a);
  });
}
