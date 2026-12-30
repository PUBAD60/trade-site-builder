import { find, signsFor, signs, urgencyOf, urgencyText, type SignId } from '../../content/finder';
import { rooms, type RoomId } from '../../content/rooms';
import { anchors, project, roomAt, startEye, view } from '../lib/house-view';
import type { HouseApi } from './house';
const root = document.querySelector<HTMLElement>('[data-check]')!;
const $ = <E extends HTMLElement>(s: string) => root.querySelector<E>(s)!, all = <E extends HTMLElement>(s: string) => [...root.querySelectorAll<E>(s)];
const scene = $('[data-scene]'), pic = $('[data-pic]'), panel = $('[data-panel]');
let room: RoomId | null = null, sign: SignId | null = null, pick = 0, treat = false, api: HouseApi | null = null, loading: Promise<unknown> | null = null;
let eye = startEye();

// ---------- 3D, only when wanted
function load() {
  return (loading ??= Promise.all([import('@core/client/scene'), import('./house')]).then(([{ mountScene }, { buildHouse }]) =>
    mountScene(scene, view, (kit) => {
      const built = buildHouse(kit);
      kit.scene.onAfterRender = () => { eye = kit.camera.position.toArray() as typeof eye; place(); };
      return built;
    })).then((a) => { api = a; if (a) { a.select(room); if (treat) a.treat(true); } }).catch(() => { scene.dataset.state = 'still'; }).then(() => { if (!api) $('.ck-turn').hidden = true; }));
}
const place = () => all('[data-spot]').forEach((b) => { const p = project(anchors[b.dataset.spot!], eye); b.style.left = `${p.x}%`; b.style.top = `${p.y}%`; });
// Phones and tablets do not run the 3D (it took over 30 s on a slow phone). They swap ready-made pictures, one per room, treat state and angle.
const pictures = !matchMedia('(min-width: 1000px) and (pointer: fine)').matches && !location.search.includes('force3d');
let angle = 1, eyes: (typeof eye)[] | null = null;
const still = scene.querySelector<HTMLImageElement>('.ck-still img')!;
function picture() {
  if (!pictures) return; scene.dataset.state = 'pictures';
  still.closest('picture')?.querySelectorAll('source').forEach((x) => x.remove()); still.removeAttribute('srcset');
  still.src = `/house/p/${room ?? 'all'}${treat ? '-treat' : ''}-${angle}.webp`;
  if (eyes) { eye = eyes[angle]; place(); }
}
if (pictures) fetch('/house/p/eyes.json').then((r) => r.json()).then((e) => { eyes = e; if (scene.dataset.state === 'pictures') picture(); }).catch(() => {});
const turnTo = (d: number) => { angle = Math.max(0, Math.min(2, angle + d)); picture(); };
if (!pictures) addEventListener('load', () => ('requestIdleCallback' in window ? requestIdleCallback(() => setTimeout(load, 900)) : setTimeout(load, 1500)));
let down: [number, number] | null = null;
pic.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; if (!pictures) load(); });
pic.addEventListener('pointerup', (e) => {
  if (pictures && down && Math.abs(e.clientX - down[0]) > 40 && Math.abs(e.clientX - down[0]) > Math.abs(e.clientY - down[1])) { turnTo(e.clientX < down[0] ? 1 : -1); down = null; return; }
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7 || (e.target as HTMLElement).closest('button')) return;
  const b = pic.getBoundingClientRect(), r = roomAt(((e.clientX - b.left) / b.width) * 100, ((e.clientY - b.top) / b.height) * 100, eye);
  if (r) setRoom(r as RoomId);
});
all('[data-turn]').forEach((b) => b.addEventListener('click', () => { if (pictures) turnTo(Math.sign(Number(b.dataset.turn))); else if (!api) load().then(() => api && b.click()); }));
$('[data-treat]').addEventListener('click', (e) => {
  treat = !treat; (e.currentTarget as HTMLElement).setAttribute('aria-checked', String(treat)); root.classList.toggle('is-treat', treat); $('[data-treat-note]').hidden = !treat; if (pictures) picture(); else load(); api?.treat(treat);
});

// ---------- the form beside it
const show = (step: string) => all('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== step; });
function setRoom(r: RoomId | null, focus = true) {
  room = r; sign = null; pick = 0; api?.select(r); picture();
  all('[data-spot],[data-room]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.spot ?? b.dataset.room) === r)));
  $('[data-row=room]').hidden = !r; $('[data-row=sign]').hidden = true;
  if (!r) { show('room'); if (focus) $('[data-pane=room] h2').focus({ preventScroll: true }); return; }
  $('[data-val=room]').textContent = rooms.find((x) => x.id === r)!.name;
  const ok = signsFor(r).map((s) => s.id as string); all('[data-sign]').forEach((b) => { b.hidden = !ok.includes(b.dataset.sign!); });
  show('sign'); if (focus) { $('[data-pane=sign] h2').focus({ preventScroll: true }); reveal(); } // never on opening the page: it would scroll past the headline
}
function setSign(s: SignId) {
  sign = s; pick = 0; $('[data-row=sign]').hidden = false; $('[data-val=sign]').textContent = signs.find((x) => x.id === s)!.name;
  const { list, bat } = find(room!, s);
  $('[data-culprits]').replaceChildren(...list.map((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ck-culprit'; b.textContent = c.name; b.addEventListener('click', () => { pick = i; paint(); }); return b; }));
  $('[data-bat]').hidden = !bat; paint(); show('result'); $('[data-pane=result] h2').focus({ preventScroll: true }); reveal();
}
const chosen = () => find(room!, sign!).list[pick];
function paint() {
  const c = chosen(), u = urgencyOf(c, sign!);
  [...$('[data-culprits]').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === pick)));
  $('[data-out=why]').textContent = c.why[sign!] ?? ''; $('[data-out=todo]').textContent = c.todo; $('[data-out=avoid]').textContent = c.avoid; $('[data-out=check]').textContent = c.check;
  const badge = $('[data-urgency]'); badge.dataset.urgency = u; $('[data-out=urgency]').textContent = urgencyText[u].label; $('[data-out=note]').textContent = urgencyText[u].note;
  const a = $<HTMLAnchorElement>('[data-read]'); a.href = c.href; a.textContent = `More about ${c.name.toLowerCase()}`;
  const go = $<HTMLAnchorElement>('[data-go]'), call = $('[data-call]'), now = u === 'now';
  // When it cannot wait, the phone comes first.
  go.classList.toggle('is-line', now); call.classList.toggle('is-line', !now); now ? go.before(call) : go.after(call);
  go.href = `/quote/?${new URLSearchParams({ pest: c.quote, where: room!, ...(note() && { notes: note() }) })}`;
}
const note = () => { const l = find(room!, sign!).list.map((c) => c.name.toLowerCase()); return `House check: ${rooms.find((r) => r.id === room)!.name}, ${signs.find((s) => s.id === sign)!.name.toLowerCase()}. Looks most like ${chosen().name.toLowerCase()}. Suggested: ${l.join(', ')}.`; };
/** On a phone the answers sit under the picture. Bring them into view without jumping past the house. */
function reveal() { const b = panel.getBoundingClientRect(); if (b.top > innerHeight * 0.72) scrollBy({ top: b.top - innerHeight * 0.5, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
all('[data-spot],[data-room]').forEach((b) => b.addEventListener('click', () => setRoom((b.dataset.spot ?? b.dataset.room) as RoomId)));
all('[data-sign]').forEach((b) => b.addEventListener('click', () => setSign(b.dataset.sign as SignId)));
$('[data-change=room]').addEventListener('click', () => setRoom(null)); $('[data-change=sign]').addEventListener('click', () => setRoom(room));
$('[data-go]').addEventListener('click', (e) => {
  const form = [...document.querySelectorAll('form[data-quote]')].pop(); if (!form) return; e.preventDefault(); // the last form: the hero form sits above the house
  const c = chosen(); document.dispatchEvent(new CustomEvent('quote:fill', { detail: { pest: c.quote, where: [room!], notes: note(), ...(c.quote === 'termites' && sign === 'wings' && { termite_why: 'wings' }) } }));
  (form.closest('section') ?? form).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
});
// Open with a room already picked (kitchen) so the panel shows real choices; the camera stays on the whole house.
const q = new URLSearchParams(location.search).get('room'); setRoom((q && rooms.some((r) => r.id === q) ? q : 'kitchen') as RoomId, false);
if (pictures) picture();
(root as any).house = { api: () => api, eye: () => eye, load, set: (r: RoomId | null, t: boolean) => { setRoom(r, false); if (t !== treat) $('[data-treat]').click(); } }; // scripts/house-pictures.mjs
root.dataset.ready = '';
