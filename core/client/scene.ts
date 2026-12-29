/** 3D shell. three.js loads only when the viewer comes near the screen, and frames render only when something changes.
 *  <div data-scene><img src="still.webp" alt="..."></div> stays as the picture if WebGL is missing or fails. */
import type * as T from 'three';
export interface SceneKit { THREE: typeof T; scene: T.Scene; camera: T.PerspectiveCamera; renderer: T.WebGLRenderer; /** ask for a redraw */ draw(): void; /** eased 0..1 change, instant with reduced motion */ tween(ms: number, fn: (k: number) => void): void }
export interface SceneOptions { fov?: number; distance?: number; height?: number; target?: [number, number, number]; startAngle?: number; /** max turn each way, radians */ swing?: number; shadows?: boolean }
export function mountScene<A>(el: HTMLElement, opts: SceneOptions, build: (k: SceneKit) => A | Promise<A>): Promise<A | null> {
  return new Promise((resolve) => {
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      try { resolve(await start(el, opts, build)); } catch (err) { console.warn('3D view not available, showing the still image.', err); el.dataset.state = 'still'; resolve(null); }
    }, { rootMargin: '300px' });
    io.observe(el);
  });
}
async function start<A>(el: HTMLElement, o: SceneOptions, build: (k: SceneKit) => A | Promise<A>) {
  const THREE = await import('three');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = o.shadows ?? true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(o.fov ?? 32, 1, 0.1, 200), target = new THREE.Vector3(...(o.target ?? [0, 0, 0]));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, swing = o.swing ?? Math.PI, home = o.startAngle ?? 0.5;
  let angle = home, goal = home, raf = 0, last = 0;
  // Optional: a page can glide the camera toward one part, el.dispatchEvent(new CustomEvent('scene:focus', { detail: [x, y, zoom] })).
  const base = target.clone(), at = [0, 0, 1], to = [0, 0, 1];
  const tweens = new Set<(t: number) => boolean>();
  const place = () => { const d = (o.distance ?? 12) * Math.max(1, 1.15 / camera.aspect) * at[2]; target.set(base.x + at[0], base.y + at[1], base.z); camera.position.set(target.x + Math.sin(angle) * d, target.y + (o.height ?? 4), target.z + Math.cos(angle) * d); camera.lookAt(target); };
  const frame = (t: number) => {
    raf = 0; const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t;
    angle += (goal - angle) * (still ? 1 : 1 - Math.exp(-dt * 12)); if (Math.abs(goal - angle) < 0.0004) angle = goal;
    let moving = false; to.forEach((v, i) => { at[i] += (v - at[i]) * (still ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(v - at[i]) < 0.001) at[i] = v; else moving = true; });
    tweens.forEach((fn) => { if (fn(t)) tweens.delete(fn); });
    place(); renderer.render(scene, camera);
    if (angle !== goal || moving || tweens.size) draw(); else last = 0;
  };
  function draw() { raf ||= requestAnimationFrame(frame); }
  const turn = (d: number) => { goal = Math.max(home - swing, Math.min(home + swing, goal + d)); draw(); };
  const tween = (ms: number, fn: (k: number) => void) => { if (still) { fn(1); draw(); return; } let t0 = 0; tweens.add((t) => { t0 ||= t; const k = Math.min(1, (t - t0) / ms); fn(1 - (1 - k) ** 3); return k === 1; }); draw(); };
  const api = await build({ THREE, scene, camera, renderer, draw, tween });
  const c = renderer.domElement; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab';
  c.setAttribute('aria-hidden', 'true');
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.append(c);
  new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); draw(); }).observe(el);
  let x = 0, held = false;
  c.addEventListener('pointerdown', (e) => { held = true; x = e.clientX; c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing'; });
  c.addEventListener('pointermove', (e) => { if (!held) return; turn(-(e.clientX - x) * 0.008); x = e.clientX; });
  const up = () => { held = false; c.style.cursor = 'grab'; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); c.remove(); el.dataset.state = 'still'; });
  // Optional buttons: <button data-turn="-1" aria-label="Turn left">
  (el.closest('[data-viewer]') ?? el).querySelectorAll<HTMLElement>('[data-turn]').forEach((b) => b.addEventListener('click', () => turn(Number(b.dataset.turn) * 0.5)));
  el.addEventListener('scene:focus', (e) => { (e as CustomEvent<number[]>).detail.forEach((v, i) => { to[i] = v; }); draw(); });
  el.dataset.state = 'live'; draw();
  return api;
}
