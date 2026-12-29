/** Small additions around the shared form: a Continue button on answers that are already filled in, links that start part-way, and the thank-you page. */
import '@core/client/quote.ts';
const form = document.querySelector<HTMLFormElement>('form[data-quote]');
if (form) {
  const enter = (i: Element) => i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  const choices = [...form.querySelectorAll<HTMLFieldSetElement>('[data-type=choice]')].map((s) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'qf-keep'; b.textContent = 'Continue'; b.hidden = true;
    b.addEventListener('click', () => { const i = s.querySelector(':checked'); if (i) enter(i); }); s.append(b); return { s, b };
  });
  const sync = () => choices.forEach(({ s, b }) => { b.hidden = !s.querySelector(':checked'); });
  document.addEventListener('quote:step', sync); document.addEventListener('quote:change', sync); form.addEventListener('change', sync); sync();
  // Clear an error while typing. Left to the shared form it goes on blur, which moves Continue out from under the first tap.
  form.addEventListener('input', (e) => { const x = (e.target as Element).closest('[data-step]')?.querySelector<HTMLElement>('[data-error]'); if (x) x.hidden = true; });
  let started = false;
  form.addEventListener('click', () => { started = true; }, true);
  form.addEventListener('keydown', () => { started = true; }, true);
  const start = () => { const s = form.querySelector<HTMLElement>('[data-step=job]:not([hidden])'), i = s?.querySelector('input:checked'); started = true; if (i) enter(i); };
  document.addEventListener('roof:start', start);
  // Answers carried over from the 3D house, the estimator or a link are passed once; Back still shows them.
  const q = new URLSearchParams(location.search), look = q.get('look'), kept = new Set([...q.keys()].filter((k) => k !== 'job'));
  const top = form.querySelector('[data-top]')!, note = document.createElement('p'); note.className = 'qf-kept'; note.hidden = true; note.textContent = 'We kept what you already picked. Press Back to change it.'; top.after(note);
  let skipping = false;
  document.addEventListener('quote:set', (e) => { const { id } = (e as CustomEvent).detail; if (id !== 'job') kept.add(id); });
  document.addEventListener('quote:step', (e) => {
    const id = (e as CustomEvent).detail.id as string, s = form.querySelector<HTMLElement>(`[data-step="${id}"]`)!;
    if (started && kept.delete(id)) {
      const i = s.querySelector<HTMLInputElement>('input:checked,input.qf-input'), ok = i && (i.type === 'radio' ? !i.dataset.stop : s.dataset.type === 'zip' ? zips.has(i.value) : !!i.value.trim());
      if (ok) { skipping = true; queueMicrotask(() => (i.type === 'radio' ? enter(i) : s.querySelector<HTMLElement>('.qf-next')!.click())); return; }
    }
    note.hidden = !skipping; skipping = false;
  });
  // ZIP outside the service list: say so, but let them send it.
  const zips = new Set((document.querySelector<HTMLElement>('[data-zips]:not(form)')?.dataset.zips ?? '').split(' ')), zip = form.querySelector<HTMLInputElement>('[name=zip]')!, far = document.createElement('p');
  far.className = 'qf-far'; far.setAttribute('role', 'status'); zip.after(far);
  const farCheck = () => { far.textContent = /^\d{5}$/.test(zip.value) && !zips.has(zip.value) ? 'That is outside our usual area. Send it anyway and we will tell you if we can help.' : ''; };
  zip.addEventListener('input', farCheck); farCheck();
  // Photos: images only, five at most.
  const files = form.querySelector<HTMLInputElement>('.qf-file')!, photos = files.closest<HTMLElement>('[data-step]')!;
  const photosOk = () => { const l = [...(files.files ?? [])], msg = l.length > 5 ? `You picked ${l.length} photos. Please pick 5 or fewer.` : l.some((f) => !f.type.startsWith('image/')) ? 'Please pick photos only.' : ''; const x = photos.querySelector<HTMLElement>('[data-error]')!; x.textContent = msg; x.hidden = !msg; return !msg; };
  files.addEventListener('change', () => queueMicrotask(photosOk));
  photos.addEventListener('click', (e) => { if ((e.target as Element).closest('.qf-next') && !photosOk()) e.stopImmediatePropagation(); }, true);
  photos.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === files) e.stopPropagation(); }, true);
  if (look) document.dispatchEvent(new CustomEvent('quote:set', { detail: { id: 'look', value: look.slice(0, 120) } }));
  if (q.get('job')) start();
  document.addEventListener('quote:done', () => { if (!('demo' in form.dataset)) location.href = '/thank-you/'; });
}
