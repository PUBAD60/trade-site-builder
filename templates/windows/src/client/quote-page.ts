import { wall, describe, type Design } from '../lib/wall';
const LEAD = 'From the wall planner: ', PRICED = 'From the prices page: ';
const set = (id: string, value: string | string[]) => document.dispatchEvent(new CustomEvent('quote:set', { detail: { id, value } }));
const store = { get: (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } }, drop: (k: string) => { try { sessionStorage.removeItem(k); } catch { /* storage blocked */ } } };
document.addEventListener('DOMContentLoaded', () => {
  const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
  const q = new URLSearchParams(location.search), form = $<HTMLFormElement>('[data-quote]'), notes = form.querySelector<HTMLTextAreaElement>('[name=notes]'), box = $('[data-mine]'), sum = $('[data-sum-box]');
  const o = JSON.parse($('#planner-options').textContent!), zips: string[] = JSON.parse($('#zips').textContent!), job = q.get('job'), windows = (j?: string | null) => !j || j === 'replace' || j === 'both';
  const extra: string[] = [], known = [...form.querySelectorAll<HTMLInputElement>('[name=styles]')].map((i) => i.value);

  const priced = store.get('price-note');
  if (priced && q.has('job')) { extra.push(PRICED + priced); sum.querySelector('[data-sum]')!.textContent = priced; sum.hidden = false; }

  let d: Design | null = null; try { d = JSON.parse(store.get('wall-design') ?? 'null'); } catch { d = null; }
  const get = (l: any[], id: string) => l.find((x) => x.id === id)?.hex as string | undefined;
  let mine = false;
  if (d && windows(job)) {
    const c = { out: get(o.outside, d.out), in: get(o.inside, d.in), trim: get(o.trim, d.trim), siding: get(o.siding, d.siding) };
    if (Object.values(c).every(Boolean) && Array.isArray(d.styles)) {
      const words = describe(d, o); mine = true; extra.push(LEAD + words);
      box.querySelector('[data-pic]')!.innerHTML = wall({ ...d, view: 'out' }, c as any, 'q'); box.querySelector('[data-words]')!.textContent = words; box.hidden = false;
      const picked = [...new Set(d.styles)].filter((s) => known.includes(s)), filled = !q.has('styles'); if (filled) set('styles', picked);
      box.querySelector('[data-drop]')!.addEventListener('click', () => {
        mine = false; box.hidden = true; store.drop('wall-design'); if (filled) set('styles', []);
        if (notes) set('notes', notes.value.replace(LEAD + words, '').trim());
      });
    }
  }
  if (notes && !notes.value && extra.length) set('notes', extra.join('\n'));

  // Choice questions move on with a tap. Keyboard users and pre-filled answers get a button as well.
  const go = (i: HTMLInputElement) => i.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
  form.querySelectorAll<HTMLElement>('.qf-choice').forEach((s) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'qf-next qf-go'; b.textContent = 'Continue';
    b.addEventListener('click', () => { const i = s.querySelector<HTMLInputElement>('input:checked'); if (i) go(i); }); s.append(b);
  });

  const picked = () => form.querySelector<HTMLInputElement>('[name=job]:checked')?.value, zip = form.querySelector<HTMLInputElement>('[name=zip]')!;
  const away = () => /^\d{5}$/.test(zip.value) && !zips.includes(zip.value);
  document.addEventListener('quote:step', (e) => {
    const id = (e as CustomEvent).detail.id as string;
    $('[data-callfirst]').hidden = picked() !== 'broken'; $('[data-outside]').hidden = !(id === 'contact' && away());
    if (mine) box.hidden = !windows(picked());
  });
  const file = form.querySelector<HTMLInputElement>('input[type=file]');
  file?.addEventListener('change', () => {
    const list = [...(file.files ?? [])], msg = list.some((f) => !f.type.startsWith('image/')) ? 'Please add photos only.' : list.length > 6 ? 'Six photos at most, please.' : '';
    if (!msg) return; file.value = ''; const err = file.closest('.qf-step')!.querySelector<HTMLElement>('[data-error]')!;
    setTimeout(() => { err.textContent = msg; err.hidden = false; });
  });

  // Arriving with the job already chosen: answer the first question for the visitor. Back still works.
  const pick = job && form.querySelector<HTMLInputElement>(`[name=job][value="${CSS.escape(job)}"]`);
  if (pick) go(pick);
  document.addEventListener('quote:done', () => { store.drop('wall-design'); store.drop('price-note'); location.assign(away() ? '/thank-you/?area=check' : '/thank-you/'); });
});
