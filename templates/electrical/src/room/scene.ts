/** The 3D living room. Built from simple shapes and drawn textures, so there is no model to download.
 *  Every light is always in the scene; switching only changes its strength, so no shader is ever rebuilt. */
import type * as T from 'three';
import type { SceneKit } from '@core/client/scene';
import { type Room, WARMTH, DIM } from './shared';
export interface RoomApi { set(r: Room, instant?: boolean): void; picture(width?: number): string }

const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function canvas(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')!); return c; }

export async function buildRoom({ THREE, scene, camera, renderer, tween }: SceneKit, start: Room): Promise<RoomApi> {
  const { RoundedBoxGeometry: RB } = await import('three/addons/geometries/RoundedBoxGeometry.js');
  renderer.toneMappingExposure = 1.05; renderer.shadowMap.autoUpdate = false; scene.background = new THREE.Color('#0d1016');
  const tex = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; };
  const mat = (color: string, roughness = 0.9, o: T.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });
  const add = (g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, shadow = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; scene.add(o); return o; };
  const box = (w: number, h: number, d: number, m: T.Material, x: number, y: number, z: number, r = 0.03) => add(new RB(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z);
  const plane = (w: number, h: number, m: T.Material, x: number, y: number, z: number, rx = 0, ry = 0) => { const o = add(new THREE.PlaneGeometry(w, h), m, x, y, z, false); o.rotation.set(rx, ry, 0); return o; };
  const W = 5.6, D = 8.2, H = 2.7, zb = -2.6, zc = zb + D / 2;

  // Oak floor boards, a wool rug and a soft plaster wall, all drawn once.
  const r = rng(7);
  const boards = tex(canvas(1024, 1024, (g) => { for (let row = 0; row < 14; row++) { let x = -r() * 400; while (x < 1024) { const w = 300 + r() * 340, l = 46 + r() * 9; g.fillStyle = `hsl(${30 + r() * 5} ${30 + r() * 8}% ${l}%)`; g.fillRect(x, row * 73.2, w, 73.2); for (let i = 0; i < 18; i++) { g.strokeStyle = `hsl(28 35% ${l - 7}% / ${0.1 + r() * 0.2})`; g.beginPath(); const y = row * 73.2 + r() * 73; g.moveTo(x, y); g.bezierCurveTo(x + w * 0.3, y + r() * 6 - 3, x + w * 0.6, y + r() * 6 - 3, x + w, y); g.stroke(); } g.fillStyle = 'hsl(25 30% 24% / .6)'; g.fillRect(x + w - 1.5, row * 73.2, 1.5, 73.2); x += w; } g.fillStyle = 'hsl(25 30% 24% / .6)'; g.fillRect(0, row * 73.2, 1024, 1.5); } }), 2.4, 3.4);
  const rug = tex(canvas(512, 512, (g) => { g.fillStyle = '#d9d0bf'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { g.fillStyle = `hsl(36 ${12 + r() * 10}% ${70 + r() * 16}% / .5)`; g.fillRect(r() * 512, r() * 512, 2, 2); } g.strokeStyle = '#8f5b43'; g.lineWidth = 7; g.strokeRect(26, 26, 460, 460); g.strokeStyle = '#3e4b5e'; g.lineWidth = 3; g.strokeRect(44, 44, 424, 424); }));
  const plaster = (base: string, seed: number) => { const q = rng(seed); return tex(canvas(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${q() > 0.5 ? '255,255,255' : '0,0,0'},${0.008 + q() * 0.012})`; g.beginPath(); g.arc(q() * 256, q() * 256, 0.8 + q() * 2.5, 0, 7); g.fill(); } }), 3, 2); };
  const fabric = (base: string, seed: number) => { const q = rng(seed); return tex(canvas(128, 128, (g) => { g.fillStyle = base; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${q() > 0.5 ? '255,255,255' : '0,0,0'},${0.04 + q() * 0.05})`; g.fillRect(q() * 128, q() * 128, 1 + q() * 2, 1); } }), 4, 4); };

  const sage = mat('#ffffff', 0.95, { map: plaster('#7f8f80', 3) }), side = mat('#ffffff', 0.95, { map: plaster('#ebe6dc', 4) }), white = mat('#f4f2ec', 0.55), oak = mat('#a47b52', 0.55), walnut = mat('#6a4a33', 0.5);
  const oat = mat('#ffffff', 1, { map: fabric('#cdbfa6', 5) }), oat2 = mat('#ffffff', 1, { map: fabric('#d8ccb5', 6) }), brass = mat('#c5a064', 0.32, { metalness: 0.85 }), black = mat('#22252a', 0.45, { metalness: 0.3 });
  plane(W, D, mat('#ffffff', 0.6, { map: boards }), 0, 0, zc, -Math.PI / 2);
  plane(W, D, mat('#f6f4ef', 1), 0, H, zc, Math.PI / 2);
  plane(W, H, sage, 0, H / 2, zb); plane(D, H, side, -W / 2, H / 2, zc, 0, Math.PI / 2); plane(D, H, side, W / 2, H / 2, zc, 0, -Math.PI / 2);
  // Baseboards and a crown along every wall.
  box(W, 0.14, 0.022, white, 0, 0.07, zb + 0.011, 0.004); box(W, 0.07, 0.05, white, 0, H - 0.035, zb + 0.025, 0.01);
  [-1, 1].forEach((k) => { box(0.022, 0.14, D, white, k * (W / 2 - 0.011), 0.07, zc, 0.004); box(0.05, 0.07, D, white, k * (W / 2 - 0.025), H - 0.035, zc, 0.01); });

  // A tall window on the left wall, with linen curtains. The glass shows dusk or daylight.
  const sky = (stops: [number, string][], trees: string) => tex(canvas(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([s, c]) => gr.addColorStop(s, c)); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const q = rng(11); g.fillStyle = trees; for (let x = -10; x < 270; x += 14 + q() * 16) { const h = 60 + q() * 70; g.beginPath(); g.ellipse(x, 256 - h * 0.45, 18 + q() * 14, h * 0.55, 0, 0, 7); g.fill(); } g.fillRect(0, 226, 256, 30); }));
  const night = sky([[0, '#16223b'], [0.6, '#33476a'], [1, '#6f6c7c']], '#101620'), day = sky([[0, '#8fb6e2'], [0.55, '#cfe1f1'], [1, '#eef1ea']], '#6f8a62');
  const glass = new THREE.MeshBasicMaterial({ map: night, toneMapped: false }); const WX = -W / 2 + 0.012, WZ = -0.55, WY = 1.4, WW = 1.9, WH = 1.6;
  plane(WW, WH, glass, WX, WY, WZ, 0, Math.PI / 2).receiveShadow = false;
  [WH / 2 + 0.04, -WH / 2 - 0.04].forEach((y) => box(0.06, 0.08, WW + 0.16, white, WX + 0.02, WY + y, WZ, 0.008)); [-1, 0, 1].forEach((k) => box(0.06, WH, k ? 0.08 : 0.045, white, WX + 0.02, WY, WZ + k * (WW / 2 + 0.04), 0.008));
  box(0.035, 0.03, WW, white, WX + 0.02, WY + 0.25, WZ, 0.006); box(0.16, 0.04, WW + 0.24, white, WX + 0.08, WY - WH / 2 - 0.08, WZ, 0.01);
  const linen = mat('#ffffff', 1, { map: fabric('#e9e2d4', 8), side: THREE.DoubleSide });
  [-1, 1].forEach((k) => { for (let i = 0; i < 4; i++) { const o = add(new THREE.CylinderGeometry(0.07, 0.07, H - 0.2, 14, 1, false, 0, Math.PI), linen, -W / 2 + 0.12, (H - 0.2) / 2, WZ + k * (WW / 2 + 0.2 + i * 0.1)); o.rotation.y = Math.PI / 2; } });
  box(0.025, 0.025, WW + 1.4, black, -W / 2 + 0.12, H - 0.12, WZ, 0.01);

  // Sofa on the back wall, with cushions and a throw.
  const sZ = zb + 0.6, sX = 0.15; box(2.5, 0.26, 0.95, oat, sX, 0.28, sZ, 0.06); box(2.5, 0.6, 0.24, oat, sX, 0.56, sZ - 0.36, 0.1);
  [-1, 1].forEach((k) => { box(0.24, 0.5, 0.95, oat, sX + k * 1.18, 0.4, sZ, 0.1); box(1.04, 0.17, 0.72, oat2, sX + k * 0.53, 0.49, sZ + 0.08, 0.08); const b = box(1.0, 0.44, 0.2, oat2, sX + k * 0.53, 0.74, sZ - 0.2, 0.09); b.rotation.x = -0.16; });
  [[-0.78, '#b5654a', 0.25], [-0.45, '#e8e1d2', 0.1], [0.98, '#2f4058', -0.3]].forEach(([x, c, a]) => { const o = box(0.44, 0.44, 0.15, mat('#ffffff', 1, { map: fabric(c as string, 9) }), sX + (x as number), 0.78, sZ - 0.04, 0.07); o.rotation.set(-0.25, a as number, 0.06); });
  box(0.5, 0.03, 0.8, mat('#ffffff', 1, { map: fabric('#9a6b52', 10) }), sX + 0.95, 0.585, sZ + 0.1, 0.012).rotation.z = 0.05;
  [[-1.1, -0.38], [1.4, -0.38], [-1.1, 0.38], [1.4, 0.38]].forEach(([x, z]) => add(new THREE.CylinderGeometry(0.022, 0.015, 0.15, 12), walnut, x, 0.075, sZ + z));

  // Rug, round coffee table, books and a vase.
  box(3.2, 0.016, 2.2, mat('#ffffff', 1, { map: rug }), sX, 0.008, -0.55, 0.006);
  add(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 64), walnut, sX, 0.42, -0.55); add(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 64), walnut, sX, 0.1, -0.55);
  [0, 2.1, 4.2].forEach((a) => add(new THREE.CylinderGeometry(0.02, 0.02, 0.38, 10), walnut, sX + Math.cos(a) * 0.36, 0.22, -0.55 + Math.sin(a) * 0.36));
  [['#8a3f33', 0.035], ['#e3dccd', 0.03], ['#33465c', 0.03]].forEach(([c, h], i) => { const o = box(0.3 - i * 0.03, h as number, 0.22, mat(c as string, 0.8), sX - 0.12, 0.457 + i * 0.033, -0.6, 0.004); o.rotation.y = 0.3 + i * 0.15; });
  add(new THREE.CylinderGeometry(0.06, 0.045, 0.2, 24), mat('#e7e2d8', 0.35), sX + 0.2, 0.54, -0.45);

  // Art above the sofa: a calm landscape in a thin oak frame.
  const art = tex(canvas(512, 340, (g) => { const gr = g.createLinearGradient(0, 0, 0, 340); gr.addColorStop(0, '#e9dcc4'); gr.addColorStop(1, '#d6c09d'); g.fillStyle = gr; g.fillRect(0, 0, 512, 340); g.fillStyle = '#c9773f'; g.beginPath(); g.arc(340, 150, 46, 0, 7); g.fill(); [['#7d8c72', 210], ['#56664f', 250], ['#3a4a3c', 290]].forEach(([c, y]) => { g.fillStyle = c as string; g.beginPath(); g.moveTo(0, y as number); for (let x = 0; x <= 512; x += 32) g.lineTo(x, (y as number) - 26 * Math.sin(x / 90 + (y as number))); g.lineTo(512, 340); g.lineTo(0, 340); g.fill(); }); }), 1, 1);
  box(1.36, 0.92, 0.035, oak, sX, 1.72, zb + 0.02, 0.006); plane(1.26, 0.82, mat('#ffffff', 0.9, { map: art }), sX, 1.72, zb + 0.039);

  // Sideboard on the right wall with a small lamp and a bowl; an armchair and a fig tree.
  box(0.44, 0.66, 1.7, walnut, W / 2 - 0.23, 0.4, -1.15, 0.015); [-1.57, -0.73].forEach((z) => box(0.012, 0.52, 0.8, mat('#7a573d', 0.5), W / 2 - 0.456, 0.42, z, 0.004)); [-1, 1].forEach((k) => add(new THREE.CylinderGeometry(0.014, 0.01, 0.08, 8), walnut, W / 2 - 0.36, 0.04, -1.15 + k * 0.75));
  add(new THREE.SphereGeometry(0.11, 32, 20), mat('#dcd3c3', 0.4), W / 2 - 0.25, 0.84, -1.75); add(new THREE.CylinderGeometry(0.12, 0.17, 0.22, 40, 1, true), mat('#efe7d8', 1, { side: THREE.DoubleSide }), W / 2 - 0.25, 1.08, -1.75);
  add(new THREE.SphereGeometry(0.17, 32, 12, 0, 7, Math.PI / 2, Math.PI / 2), mat('#3d4a40', 0.5, { side: THREE.DoubleSide }), W / 2 - 0.25, 0.9, -0.7).scale.y = 0.6;
  const cx = 1.75, cz = 0.75, chair = new THREE.Group(); chair.position.set(cx, 0, cz); chair.rotation.y = -0.75; scene.add(chair);
  const part = (w: number, h: number, d: number, m: T.Material, x: number, y: number, z: number, rr = 0.06) => { const o = new THREE.Mesh(new RB(w, h, d, 3, Math.min(rr, w / 2.01, h / 2.01, d / 2.01)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; chair.add(o); return o; };
  const rust = mat('#ffffff', 1, { map: fabric('#a85a3c', 12) }); part(0.82, 0.2, 0.8, rust, 0, 0.36, 0); part(0.82, 0.55, 0.16, rust, 0, 0.7, -0.34).rotation.x = -0.12; [-1, 1].forEach((k) => part(0.12, 0.3, 0.76, rust, k * 0.4, 0.55, 0));
  [[-0.34, -0.3], [0.34, -0.3], [-0.34, 0.3], [0.34, 0.3]].forEach(([x, z]) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.014, 0.26, 10), walnut); o.position.set(x, 0.13, z); o.castShadow = true; chair.add(o); });
  const px = -W / 2 + 0.55, pz = zb + 0.5; add(new THREE.CylinderGeometry(0.2, 0.16, 0.38, 40), mat('#e5ddd0', 0.7), px, 0.19, pz);
  const leaf = new THREE.SphereGeometry(1, 14, 8), green = mat('#45603c', 0.7); for (let i = 0; i < 46; i++) { const a = i * 2.4, t = i / 46, rr = 0.12 + 0.28 * Math.sin(t * 2.8), y = 0.75 + t * 1.15; const o = add(leaf, green, px + Math.cos(a) * rr, y, pz + Math.sin(a) * rr); o.scale.set(0.09, 0.016, 0.13); o.rotation.set(-0.4 - t * 0.6, -a + Math.PI / 2, 0, 'YXZ'); }
  add(new THREE.CylinderGeometry(0.014, 0.02, 1.5, 8), mat('#5b4a33'), px, 1.0, pz);

  // The fixtures. Emissive parts glow with the light's own color when it is on.
  const glow = () => new THREE.MeshBasicMaterial({ color: '#2a2a2a', toneMapped: false });
  const spotAt: [number, number][] = [-1.9, 0, 1.9].flatMap((x) => [[x, zb + 0.95], [x, 0.55]] as [number, number][]);
  const cans = spotAt.map(([x, z]) => {
    const l = new THREE.SpotLight('#fff', 0, 0, 0.95, 0.7, 1.7); l.position.set(x, H - 0.03, z); l.target.position.set(x, 0, z); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.radius = 5; l.shadow.bias = -0.002; l.shadow.normalBias = 0.05; scene.add(l, l.target);
    const ring = add(new THREE.RingGeometry(0.06, 0.085, 40), white, x, H - 0.004, z, false), lens = add(new THREE.CircleGeometry(0.06, 40), glow(), x, H - 0.003, z, false); ring.rotation.x = lens.rotation.x = Math.PI / 2; return { l, lens };
  });
  // Pendant: a linen drum over the coffee table. A spot throws the pool of light on the table, a point light lifts the ceiling.
  const PY = 2.2; add(new THREE.CylinderGeometry(0.006, 0.006, H - PY - 0.12, 6), black, sX, (H + PY + 0.12) / 2, -0.55, false); add(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 24), black, sX, H - 0.01, -0.55, false);
  const shadeMat = new THREE.MeshStandardMaterial({ color: '#efe6d6', roughness: 1, side: THREE.DoubleSide, emissive: '#000000' }); add(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 48, 1, true), shadeMat, sX, PY, -0.55, true);
  const disc = add(new THREE.CircleGeometry(0.33, 48), glow(), sX, PY - 0.12, -0.55, false); disc.rotation.x = Math.PI / 2;
  const pSpot = new THREE.SpotLight('#fff', 0, 0, 1.0, 0.8, 1.6); pSpot.position.set(sX, PY - 0.1, -0.55); pSpot.target.position.set(sX, 0, -0.55); pSpot.castShadow = true; pSpot.shadow.mapSize.set(512, 512); pSpot.shadow.radius = 6; pSpot.shadow.bias = -0.002; pSpot.shadow.normalBias = 0.05;
  const pUp = new THREE.PointLight('#fff', 0, 0, 2); pUp.position.set(sX, PY + 0.2, -0.55); scene.add(pSpot, pSpot.target, pUp);
  // Wall lights: two brass sconces either side of the art, washing the green wall up and down.
  const sconces = [-1, 1].map((k) => {
    const x = sX + k * 1.05, y = 1.8; add(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 24), brass, x, y, zb + 0.01, false).rotation.x = Math.PI / 2; box(0.02, 0.02, 0.12, brass, x, y, zb + 0.07, 0.005);
    const sm = new THREE.MeshStandardMaterial({ color: '#f1e8d8', roughness: 1, side: THREE.DoubleSide, emissive: '#000000' }); add(new THREE.CylinderGeometry(0.075, 0.075, 0.2, 32, 1, true), sm, x, y, zb + 0.15);
    const l = new THREE.PointLight('#fff', 0, 0, 2); l.position.set(x, y, zb + 0.18); scene.add(l); return { l, sm };
  });

  // Daylight and the evening light from outside.
  const hemi = new THREE.HemisphereLight('#ffffff', '#efe5d6', 0.2); const sun = new THREE.DirectionalLight('#fff3df', 0); sun.position.set(-7.5, 3.4, 0.4); sun.target.position.set(0.6, 0, -0.9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 }); const fill = new THREE.DirectionalLight('#8fa3c8', 0.18); fill.position.set(-6, 2.2, -0.6); scene.add(hemi, sun, sun.target, fill);

  let now: Room = start;
  const set = (v: Room, instant = false) => {
    now = v; renderer.shadowMap.needsUpdate = true;
    const col = new THREE.Color(WARMTH[v.warmth].hex), p = DIM[v.dim].level ** 1.4, isDay = v.time === 'day', on = (k: string) => (v.lights.includes(k as any) ? p : 0);
    glass.map = isDay ? day : night; glass.needsUpdate = true;
    const want = { can: 12 * on('cans'), pSpot: 9 * on('pendant'), pUp: 1.6 * on('pendant'), sc: 2.2 * on('sconces'), hemi: isDay ? 0.95 : 0.09, sun: isDay ? 4.2 : 0, fill: isDay ? 0 : 0.16 };
    const from = { can: cans[0].l.intensity, pSpot: pSpot.intensity, pUp: pUp.intensity, sc: sconces[0].l.intensity, hemi: hemi.intensity, sun: sun.intensity, fill: fill.intensity }, c0 = cans[0].l.color.clone();
    const glowOf = (k: string) => new THREE.Color(col).multiplyScalar(on(k) ? 0.4 + 0.75 * p : 0);
    const step = (k: number) => {
      const m = (a: number, b: number) => a + (b - a) * k, c = c0.clone().lerp(col, k);
      cans.forEach((x) => { x.l.intensity = m(from.can, want.can); x.l.color.copy(c); (x.lens.material as T.MeshBasicMaterial).color.copy(glowOf('cans')).lerp(new THREE.Color('#3a3a3a'), on('cans') ? 0 : 1); });
      pSpot.intensity = m(from.pSpot, want.pSpot); pUp.intensity = m(from.pUp, want.pUp); pSpot.color.copy(c); pUp.color.copy(c);
      (disc.material as T.MeshBasicMaterial).color.copy(on('pendant') ? glowOf('pendant') : new THREE.Color('#d9d2c4').multiplyScalar(isDay ? 0.9 : 0.12)); shadeMat.emissive.copy(col).multiplyScalar(on('pendant') * 0.55);
      sconces.forEach((s) => { s.l.intensity = m(from.sc, want.sc); s.l.color.copy(c); s.sm.emissive.copy(col).multiplyScalar(on('sconces') * 0.8); });
      hemi.intensity = m(from.hemi, want.hemi); sun.intensity = m(from.sun, want.sun); fill.intensity = m(from.fill, want.fill);
    };
    if (instant) step(1); else tween(220, step);
  };
  set(start, true);
  return { set, picture(width = 480) { set(now, true); renderer.render(scene, camera); const s = renderer.domElement, c = document.createElement('canvas'); c.width = width; c.height = Math.round((width * s.height) / s.width); c.getContext('2d')!.drawImage(s, 0, 0, c.width, c.height); return c.toDataURL('image/webp', 0.85); } };
}
