/** Hero photo follows the job: hover, focus or tap an answer in the quote form and the photo changes to that kind of work.
 *  Put data-swap='{"answer value":"/photo.webp"}' on the hero and data-swap-pic on the photo's wrapper (position: relative or absolute). */
export function heroSwap() {
  document.querySelectorAll<HTMLElement>('[data-swap]').forEach((hero) => {
    const map = JSON.parse(hero.dataset.swap!) as Record<string, string>, box = hero.querySelector<HTMLElement>('[data-swap-pic]'), form = hero.querySelector<HTMLFormElement>('form[data-quote]');
    if (!box || !form) return;
    let want = '', picked = '', timer = 0;
    const show = (v: string) => {
      if (v === want) return; want = v;
      const old = [...box.querySelectorAll<HTMLElement>('.swap')], drop = () => old.forEach((o) => { o.classList.remove('on'); setTimeout(() => o.remove(), 450); });
      if (!map[v]) { drop(); return; }
      const im = new Image(); im.className = 'swap'; im.alt = ''; im.src = map[v];
      im.decode().then(() => { if (want !== v) return; box.append(im); im.getBoundingClientRect(); im.classList.add('on'); setTimeout(() => old.forEach((o) => o.remove()), 450); }).catch(() => {});
    };
    const val = (e: Event) => (e.target as HTMLElement).closest('.qf-option')?.querySelector<HTMLInputElement>('input')?.value ?? '';
    const later = (v: string, ms: number) => { clearTimeout(timer); timer = window.setTimeout(() => show(v), ms); };
    form.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && map[val(e)]) later(val(e), 110); });
    form.addEventListener('pointerleave', () => later(picked, 250));
    form.addEventListener('focusin', (e) => { if (map[val(e)]) later(val(e), 0); });
    form.addEventListener('change', (e) => { const v = (e.target as HTMLInputElement).value; if (map[v]) { picked = v; later(v, 0); } });
  });
}
