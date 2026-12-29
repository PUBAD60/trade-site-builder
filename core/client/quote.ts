type Answers = Record<string, string | string[]>;
function init(form: HTMLFormElement) {
  const $ = <T extends HTMLElement>(s: string, r: ParentNode = form) => r.querySelector<T>(s);
  const steps = [...form.querySelectorAll<HTMLFieldSetElement>('[data-step]')];
  const top = $('[data-top]')!, back = $('[data-back]')!, count = $('[data-count]')!, bar = $<HTMLProgressElement>('[data-bar]')!;
  const submit = $<HTMLButtonElement>('[data-submit]')!, stopBox = $('[data-stopbox]')!, done = $('[data-done]')!;
  const trail: string[] = [];
  // Steps already answered by a tap in the home hero (?job=x&start=job): passed over once, still there on Back.
  const given = new Set<string>();
  let current = steps[0];
  form.noValidate = true;

  const values = (s: HTMLFieldSetElement) => [...s.querySelectorAll<HTMLInputElement>('input:checked')].map((i) => i.value);
  const read = (s: HTMLFieldSetElement): string | string[] => {
    const t = s.dataset.type;
    if (t === 'multi') return values(s);
    if (t === 'choice') return values(s)[0] ?? '';
    return s.querySelector<HTMLInputElement | HTMLTextAreaElement>('input,textarea')?.value.trim() ?? '';
  };
  const answers = (): Answers => Object.fromEntries(steps.filter(visible).map((s) => [s.dataset.step!, read(s)]));
  function visible(s: HTMLFieldSetElement): boolean {
    if (!s.dataset.showif) return true;
    return Object.entries(JSON.parse(s.dataset.showif) as Record<string, string[]>).every(([id, ok]) => {
      const dep = steps.find((x) => x.dataset.step === id)!;
      return visible(dep) && [read(dep)].flat().some((v) => ok.includes(v));
    });
  }
  const emit = (n: string, detail: object) => document.dispatchEvent(new CustomEvent(n, { detail }));
  const fail = (s: HTMLElement, msg: string) => { const e = $('[data-error]', s)!; e.textContent = msg; e.hidden = !msg; };

  function check(s: HTMLFieldSetElement): boolean {
    const v = read(s), type = s.dataset.type;
    let msg = '', bad: HTMLElement | null = null;
    if (type === 'contact') {
      for (const i of s.querySelectorAll<HTMLInputElement>('.qf-input')) {
        const digits = i.value.replace(/\D/g, '').length;
        const wrong = i.name === 'name' ? (!i.value.trim() && 'Please add your name.') : i.name === 'phone' ? (digits < 10 && 'Please add a 10-digit phone number.') : i.value && !i.checkValidity() && 'That email does not look right.';
        i.setAttribute('aria-invalid', String(!!wrong));
        if (wrong && !msg) { msg = wrong; bad = i; }
      }
    } else if (type === 'zip') { const uk = s.querySelector('input')?.hasAttribute('data-uk'); if (!(uk ? /^[A-Z]{1,2}\d[A-Z\d]?(\s*\d[A-Z]{2})?$/i : /^\d{5}$/).test((v as string).trim())) { msg = uk ? 'Please enter your postcode.' : 'Please enter a 5-digit ZIP code.'; bad = s.querySelector('input'); } }
    else if (type === 'photo') {
      const f = [...(s.querySelector<HTMLInputElement>('input[type=file]')?.files ?? [])];
      if (f.length > 5) msg = 'Please pick 5 photos or fewer.'; else if (f.some((x) => !x.type.startsWith('image/'))) msg = 'Please pick photos only.';
    } else if (!('optional' in s.dataset) && !v.length) msg = type === 'multi' ? 'Pick at least one.' : type === 'choice' ? 'Pick one to continue.' : 'Please fill this in.';
    fail(s, msg); bad?.focus();
    return !msg;
  }
  /** An optional question says Skip until it has an answer. */
  function label(s: HTMLFieldSetElement) { const b = $('[data-next]', s); if (b && 'optional' in s.dataset) b.textContent = read(s).length || s.querySelector<HTMLInputElement>('[type=file]')?.files?.length ? 'Continue' : 'Skip'; }
  function show(s: HTMLFieldSetElement, focus = true) {
    current = s; stopBox.hidden = true;
    const list = steps.filter(visible), i = list.indexOf(s), last = i === list.length - 1;
    steps.forEach((x) => { x.hidden = x !== s; });
    form.querySelectorAll<HTMLElement>('[data-next]').forEach((b) => { b.hidden = last; });
    label(s); submit.hidden = !last; back.style.visibility = trail.length ? 'visible' : 'hidden'; form.dataset.at = String(trail.length);
    count.textContent = `Question ${i + 1} of ${list.length}`; bar.value = Math.round((i / list.length) * 100);
    if (focus) {
      $('legend', s)?.focus({ preventScroll: true });
      // On phones a long question can leave the next one above the screen: bring the form back into view.
      const y = form.getBoundingClientRect().top;
      if (($('legend', s)?.getBoundingClientRect().top ?? 0) < 72) scrollTo({ top: scrollY + y - 96, behavior: 'instant' });
      else { // a taller question than the last: bring its answers up into view, never past its own top
        const over = form.getBoundingClientRect().bottom + (innerWidth < 761 ? 92 : 24) - innerHeight; // 92 clears the phone's Call bar
        if (over > 0 && y > 96) scrollBy({ top: Math.min(over, y - 96), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }
    }
    emit('quote:step', { id: s.dataset.step });
  }
  function next() {
    if (!check(current)) return;
    // A safety answer always stops the form, however the person moved on (tap, Enter or Continue).
    const stop = current.querySelector<HTMLInputElement>('input:checked[data-stop]')?.dataset.stop;
    if (stop) return halt(stop);
    const list = steps.filter(visible), n = list[list.indexOf(current) + 1];
    if (!n) return;
    trail.push(current.dataset.step!);
    if (given.delete(n.dataset.step!) && n !== list.at(-1)) { current = n; return next(); }
    show(n);
  }
  function halt(raw: string) {
    const s = JSON.parse(raw) as { title: string; body: string; call?: { label: string; tel: string } };
    stopBox.replaceChildren();
    const h = document.createElement('h3'); h.textContent = s.title; const p = document.createElement('p'); p.textContent = s.body; stopBox.append(h, p);
    if (s.call) { const a = document.createElement('a'); a.href = `tel:${s.call.tel}`; a.className = 'qf-call'; a.textContent = s.call.label; stopBox.append(a); }
    trail.push(current.dataset.step!); form.dataset.at = String(trail.length); current.hidden = true; submit.hidden = true; back.style.visibility = 'visible'; stopBox.hidden = false; stopBox.focus();
  }

  // Clear the error while typing, not on blur: on blur the buttons move and the first tap on Continue is lost.
  form.addEventListener('input', (e) => { const s = (e.target as HTMLElement).closest<HTMLElement>('[data-step]'); if (s) { fail(s, ''); label(s as HTMLFieldSetElement); } });
  form.addEventListener('change', (e) => {
    const i = e.target as HTMLInputElement, s = i.closest<HTMLFieldSetElement>('[data-step]'); if (!s) return;
    fail(s, ''); label(s); emit('quote:change', { id: s.dataset.step, value: read(s), answers: answers() });
  });
  // Radios advance on a real tap or Enter, not while arrowing through the options.
  form.addEventListener('click', (e) => {
    const i = e.target as HTMLInputElement;
    if (i.type === 'checkbox' && i.checked && 'tap' in (i.closest<HTMLElement>('[data-step]')?.dataset ?? {})) { if ((e as MouseEvent).detail) setTimeout(next, 160); return; }
    if (i.type !== 'radio' || !(e as MouseEvent).detail) return;
    setTimeout(() => (i.dataset.stop ? halt(i.dataset.stop) : next()), 160);
  });
  form.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (e.key !== 'Enter' || t.tagName === 'TEXTAREA' || t.tagName === 'BUTTON' || t.tagName === 'A') return;
    if (submit.hidden) { e.preventDefault(); const st = current.querySelector<HTMLInputElement>('input:checked')?.dataset.stop; st ? halt(st) : next(); }
  });
  // Hero only: the less common answers wait behind one button.
  $('[data-more]')?.addEventListener('click', (e) => { form.classList.add('qf-all'); (e.currentTarget as HTMLElement).remove(); form.querySelector<HTMLInputElement>('.qf-rest input')?.focus(); });
  form.querySelectorAll('[data-next]').forEach((b) => b.addEventListener('click', next));
  back.addEventListener('click', () => { const id = trail.pop(); if (id) show(steps.find((s) => s.dataset.step === id)!); });
  document.addEventListener('quote:set', (e) => {
    const { id, value } = (e as CustomEvent).detail as { id: string; value: string | string[] };
    const s = steps.find((x) => x.dataset.step === id); if (!s) return;
    const vals = [value].flat(), picks = s.querySelectorAll<HTMLInputElement>('input[type=radio],input[type=checkbox]');
    if (picks.length) picks.forEach((i) => { i.checked = vals.includes(i.value); }); else { const i = s.querySelector<HTMLInputElement>('input,textarea'); if (i && i.type !== 'file') i.value = vals[0]; }
    emit('quote:change', { id, value: read(s), answers: answers() }); if (!stopBox.hidden) return; show(current, false);
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = steps.filter(visible).find((s) => !check(s)); if (bad) { show(bad); check(bad); return; }
    const data = new FormData(form); if (data.get('company_site')) return;
    steps.filter((s) => !visible(s)).forEach((s) => data.delete(s.dataset.step!));
    submit.disabled = true;
    try {
      if (!('demo' in form.dataset)) { const r = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } }); if (!r.ok) throw new Error(String(r.status)); }
      steps.forEach((s) => { s.hidden = true; }); submit.hidden = true; top.hidden = true; done.hidden = false; done.focus(); emit('quote:done', {});
    } catch { fail(current, 'That did not send. Please try again, or call us.'); } finally { submit.disabled = false; }
  });
  new URLSearchParams(location.search).forEach((v, k) => { const s = steps.find((x) => x.dataset.step === k); s?.querySelectorAll<HTMLInputElement>('input[type=radio],input[type=checkbox]').forEach((i) => { if (i.value === v && !i.dataset.stop) i.checked = true; }); const z = s?.dataset.type === 'zip' ? s.querySelector('input') : null; if (z && (z.hasAttribute('data-uk') ? /^[A-Z]{1,2}\d[A-Z\d]?(\s*\d[A-Z]{2})?$/i : /^\d{5}$/).test(v)) z.value = v; });
  top.hidden = false;
  const start = (new URLSearchParams(location.search).get('start') ?? '').split(',');
  steps.filter((s) => start.includes(s.dataset.step!) && s.querySelector('input:checked')).forEach((s) => given.add(s.dataset.step!));
  if (given.delete(steps[0].dataset.step!)) { current = steps[0]; next(); } else show(steps[0], false);
}
document.querySelectorAll<HTMLFormElement>('form[data-quote]').forEach(init);
