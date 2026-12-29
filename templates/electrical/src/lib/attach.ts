/** Carries a tool result into the quote form, on this page or the next one. */
export interface Attachment { title: string; text: string; fill: Record<string, string | string[]> }
const KEY = 'quote-attachment';
const set = (id: string, value: string | string[]) => document.dispatchEvent(new CustomEvent('quote:set', { detail: { id, value } }));
export function show(a: Attachment) {
  const box = document.querySelector<HTMLElement>('[data-att]'); if (!box) return false;
  Object.entries(a.fill).forEach(([k, v]) => set(k, v)); set('details', a.text);
  box.querySelector('[data-att-title]')!.textContent = a.title; box.querySelector('[data-att-text]')!.textContent = a.text; box.hidden = false;
  return true;
}
export function attach(a: Attachment, href: string) {
  try { sessionStorage.setItem(KEY, JSON.stringify(a)); } catch { /* private mode: same-page form still works */ }
  if (!show(a)) { location.href = href; return; }
  document.querySelector('#quote-box')!.scrollIntoView({ block: 'start' });
  document.querySelector<HTMLElement>('[data-att]')!.focus({ preventScroll: true });
}
export function clear() { try { sessionStorage.removeItem(KEY); } catch { /* nothing stored */ } }
export function restore() { try { const s = sessionStorage.getItem(KEY); if (s) show(JSON.parse(s)); } catch { /* nothing stored */ } }
/** Update a note that is already in the form on this page. null takes it out. */
export function refresh(a: Attachment | null) {
  const box = document.querySelector<HTMLElement>('[data-att]'); if (!box || box.hidden) return;
  if (!a) { box.querySelector<HTMLElement>('[data-att-x]')!.click(); return; }
  try { sessionStorage.setItem(KEY, JSON.stringify(a)); } catch { /* private mode */ }
  show(a);
}
