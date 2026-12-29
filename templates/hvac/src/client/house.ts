/** The house cutaway: one building, four heating and cooling systems, two seasons.
 *  Geometry and materials only. Text, prices and controls live in Explorer.astro and src/content/systems.ts. */
import type { SceneKit } from '@core/client/scene';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type * as T from 'three';

export type SystemId = 'ac-furnace' | 'heat-pump' | 'dual-fuel' | 'ductless';
export type Season = 'summer' | 'winter';
type V = [number, number, number];

/** Where each numbered part sits in the house, per system. */
export const PIN_AT: Record<SystemId, Record<string, V>> = {
  'ac-furnace': { outdoor: [6.25, 1.15, -1.0], coil: [-0.75, -1.02, -1.05], furnace: [-0.75, -2.15, -1.05], ducts: [-2.6, -0.66, -0.1], filter: [0.95, 0.75, -3.6], thermostat: [-0.35, 1.75, -3.6] },
  'heat-pump': { outdoor: [6.25, 1.45, -1.0], handler: [-0.75, -1.65, -1.05], ducts: [-2.6, -0.66, -0.1], filter: [0.95, 0.75, -3.6], thermostat: [-0.35, 1.75, -3.6] },
  'dual-fuel': { outdoor: [6.25, 1.45, -1.0], coil: [-0.75, -1.02, -1.05], furnace: [-0.75, -2.15, -1.05], ducts: [-2.6, -0.66, -0.1], filter: [0.95, 0.75, -3.6], thermostat: [-0.35, 1.75, -3.6] },
  ductless: { outdoor: [6.0, 0.85, -0.7], head: [-1.95, 2.0, -3.4], lines: [4.95, 2.1, -0.6] },
};

export function buildHouse({ THREE, scene, camera, renderer, draw, tween }: SceneKit, theme: { cool: string; warm: string; air: string; sky: string }) {
  const small = matchMedia('(max-width: 700px)').matches;
  const rand = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(7);

  /* Light: soft room reflections, one sun, no coloured lamps. */
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.environmentIntensity = 0.42; renderer.toneMappingExposure = 0.92;
  const sun = new THREE.DirectionalLight('#fff3e2', 2.35); sun.position.set(8, 9.5, 13); sun.target.position.set(0, 2, -2); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -8, near: 2, far: 40 });
  scene.add(sun, sun.target, new THREE.HemisphereLight('#e8f1f4', '#8f8676', 0.5));
  scene.fog = new THREE.Fog(theme.sky, 27, 60);

  /* Materials */
  const paint = (w: number, h: number, fn: (g: CanvasRenderingContext2D, w: number, h: number) => void, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')!, w, h);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const speck = (g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rand() > 0.5 ? '255,255,255' : '0,0,0'},${rand() * a})`; g.fillRect(rand() * w, rand() * h, 1 + rand() * 3, 1 + rand() * 3); } };
  const planks = (base: number[]) => paint(512, 512, (g, w, h) => { for (let r = 0; r < 8; r++) for (let c = -1; c < 3; c++) { const v = (rand() - 0.5) * 22; g.fillStyle = `rgb(${base.map((b) => b + v).join()})`; const x = c * 240 + (r % 2) * 120; g.fillRect(x, r * 64, 240, 64); g.strokeStyle = 'rgba(60,40,20,.28)'; g.strokeRect(x, r * 64, 240, 64); for (let k = 0; k < 5; k++) { g.strokeStyle = 'rgba(80,50,20,.07)'; g.beginPath(); const y = r * 64 + rand() * 64; g.moveTo(x, y); g.lineTo(x + 240, y + rand() * 6 - 3); g.stroke(); } } }, 2, 1);
  const mat = (color: string, roughness = 0.85, metalness = 0, map?: T.Texture) => new THREE.MeshStandardMaterial({ color, roughness, metalness, map: map ?? null });
  const M = {
    plaster: mat('#ddd6c9', 0.95), plaster2: mat('#c3cdc8', 0.95), plaster3: mat('#d8ccb8', 0.95), cut: mat('#efece4', 0.9), trim: mat('#f4f2ec', 0.6),
    oak: mat('#ffffff', 0.55, 0, planks([186, 146, 104])), concrete: mat('#c9c8c3', 0.95, 0, paint(256, 256, (g, w, h) => { g.fillStyle = '#e4e3df'; g.fillRect(0, 0, w, h); speck(g, w, h, 900, 0.07); }, 3, 2)),
    block: mat('#d4d2cb', 0.95, 0, paint(256, 128, (g, w, h) => { g.fillStyle = '#eceae5'; g.fillRect(0, 0, w, h); speck(g, w, h, 500, 0.06); g.strokeStyle = 'rgba(90,88,80,.35)'; g.lineWidth = 2; g.strokeRect(0, 0, 256, 64); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 64); g.moveTo(0, 64); g.lineTo(0, 128); g.moveTo(256, 64); g.lineTo(256, 128); g.stroke(); }, 6, 5)),
    siding: mat('#c3ccc9', 0.8, 0, paint(64, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = '#ffffff'; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(40,50,50,.35)'; g.fillRect(0, i * 32 + 28, w, 4); } }, 1, 3)),
    shingle: mat('#ffffff', 0.95, 0, paint(256, 256, (g, w, h) => { for (let r = 0; r < 8; r++) for (let c = -1; c < 9; c++) { const v = 70 + rand() * 26; g.fillStyle = `rgb(${v},${v + 3},${v + 5})`; g.fillRect(c * 32 + (r % 2) * 16, r * 32, 31, 31); } speck(g, w, h, 1600, 0.12); }, 3, 3)),
    soil: mat('#ffffff', 1, 0, paint(512, 512, (g, w, h) => { g.fillStyle = '#74675a'; g.fillRect(0, 0, w, h); speck(g, w, h, 5000, 0.13); for (let i = 0; i < 60; i++) { const v = 105 + rand() * 40; g.fillStyle = `rgb(${v},${v - 8},${v - 20})`; g.beginPath(); g.ellipse(rand() * w, rand() * h, 3 + rand() * 8, 2 + rand() * 5, rand() * 3, 0, 7); g.fill(); } }, 9, 2)),
    grass: mat('#7f9563', 1, 0, paint(512, 512, (g, w, h) => { g.fillStyle = '#e9ecdf'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.strokeStyle = `rgba(${rand() > 0.5 ? '255,255,235' : '50,60,30'},${rand() * 0.3})`; const x = rand() * w, y = rand() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand() * 4 - 2, y - 6); g.stroke(); } }, 22, 12)),
    insul: mat('#ece5d6', 1), wood: mat('#a98256', 0.8), walnut: mat('#7c5d45', 0.6), dark: mat('#33393b', 0.6), black: mat('#1f2426', 0.5),
    galv: mat('#c3cacc', 0.36, 0.72), galvD: mat('#a7afb2', 0.42, 0.7), unit: mat('#b9c0bd', 0.5, 0.15), unitD: mat('#7a8482', 0.55, 0.2), white: mat('#f8f8f5', 0.42), copper: mat('#b77a55', 0.35, 0.8), pvc: mat('#f4f3ee', 0.4), gas: mat('#3b3f40', 0.5, 0.4),
    sofa: mat('#6e8588', 0.95), cushion: mat('#e6dfd0', 0.95), rug: mat('#b9b3a2', 1), linen: mat('#f2efe7', 0.95), throwc: mat('#8fa5a3', 0.95), cabinet: mat('#e9ebe6', 0.6), stone: mat('#f1f0ec', 0.3), steel: mat('#cfd4d5', 0.32, 0.6), leaf: mat('#5f7d57', 0.9), pot: mat('#d8d2c6', 0.8), box: mat('#c2a27a', 0.95),
    glass: new THREE.MeshBasicMaterial({ color: '#cfe2e8', toneMapped: false }), screen: mat('#1b2224', 0.25),
  };

  const root = new THREE.Group(); scene.add(root);
  const add = (geo: T.BufferGeometry, m: T.Material, p: V, to: T.Object3D = root, shadow = true) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.castShadow = shadow; o.receiveShadow = true; to.add(o); return o; };
  const box = (s: V, p: V, m: T.Material, to?: T.Object3D, shadow = true) => add(new THREE.BoxGeometry(...s), m, p, to, shadow);
  const soft = (s: V, p: V, m: T.Material, to?: T.Object3D, r = 0.05) => add(new RoundedBoxGeometry(...s, 3, Math.min(r, ...s.map((v) => v / 2.01))), m, p, to);
  const cyl = (r: number, h: number, p: V, m: T.Material, to?: T.Object3D, r2 = r) => add(new THREE.CylinderGeometry(r2, r, h, 28), m, p, to);
  const pipe = (pts: V[], r: number, m: T.Material, to?: T.Object3D) => { const c = new THREE.CurvePath<T.Vector3>(); const v = pts.map((p) => new THREE.Vector3(...p)); for (let i = 0; i < v.length - 1; i++) c.add(new THREE.LineCurve3(v[i], v[i + 1])); v.slice(1, -1).forEach((p) => add(new THREE.SphereGeometry(r * 1.08, 14, 10), m, [p.x, p.y, p.z], to)); for (let i = 0; i < v.length - 1; i++) { const d = v[i + 1].clone().sub(v[i]), o = add(new THREE.CylinderGeometry(r, r, d.length(), 16), m, [0, 0, 0], to); o.position.copy(v[i]).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); } };

  /* Ground, cut open at the front so the basement shows */
  const D = 3.8, X = 4.6, G = -0.25;
  const lawn = (w: number, d: number, x: number, z: number) => { const o = add(new THREE.PlaneGeometry(w, d), M.grass, [x, G, z], root, false); o.rotation.x = -Math.PI / 2; return o; };
  lawn(60, 16, X + 30.17, -8); lawn(60, 16, -X - 30.17, -8); lawn(9.6, 12, 0, -D - 6.1); lawn(130, 50, 0, -41);
  for (const s of [-1, 1]) box([60, 7, 0.1], [s * (X + 30.2), G - 3.52, -0.05], M.soil, root, false);
  box([9.7, 5, 0.1], [0, -5.12, -0.05], M.soil, root, false);
  for (let i = 0; i < 44; i++) { box([0.62, 1.5, 0.05], [-17 + i * 0.7, G + 0.8, -8.6], M.siding, root, false); if (i % 4 === 0) box([0.1, 1.75, 0.12], [-17.33 + i * 0.7, G + 0.87, -8.52], M.trim, root, false); }

  /* Shell */
  const W = 0.32;
  box([X * 2 + 0.7, 0.24, D + 0.3], [0, -2.72, -D / 2], M.concrete); box([X * 2 + 0.7, 2.45, 0.3], [0, -1.4, -D - 0.15], M.block);
  for (const s of [-1, 1]) {
    box([W, 2.45, D], [s * (X + W / 2), -1.4, -D / 2], M.block);
    box([W, 5.65, D], [s * (X + W / 2), 2.62, -D / 2], M.siding); box([0.02, 5.4, D], [s * (X - 0.005), 2.75, -D / 2], M.plaster); box([W - 0.06, 5.6, 0.02], [s * (X + W / 2), 2.62, 0.005], M.cut);
  }
  box([X * 2, 5.6, 0.2], [0, 2.7, -D - 0.1], M.plaster);
  box([4.58, 2.4, 0.02], [-2.3, 4.2, -D + 0.02], M.plaster2, root, false); box([4.38, 2.4, 0.02], [2.42, 4.2, -D + 0.02], M.plaster3, root, false);
  for (const y of [0, 2.9]) { box([X * 2, 0.24, D], [0, y - 0.03, -D / 2], M.cut); const f = add(new THREE.PlaneGeometry(X * 2, D), M.oak, [0, y + 0.1, -D / 2], root, false); f.rotation.x = -Math.PI / 2; box([X * 2, 0.12, 0.05], [0, y + 0.17, -D + 0.04], M.trim); }
  box([X * 2, 0.16, D], [0, 5.5, -D / 2], M.cut); box([X * 2 - 0.3, 0.22, D - 0.1], [0, 5.68, -D / 2], M.insul);
  box([0.14, 2.42, D], [0.16, 4.21, -D / 2], M.cut); box([0.14, 2.65, 1.3], [0.16, 1.42, -D + 0.65], M.cut);
  for (let i = -4; i <= 4; i++) box([0.09, 0.2, D - 0.3], [i * 1.05, -0.25, -D / 2 - 0.1], M.wood);

  /* Roof: two slopes over a gable, cut on the same plane as the house */
  const rise = 2.35, run = X + W + 0.45, slope = Math.hypot(rise, run), ang = Math.atan2(rise, run);
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * run / 2, 5.55 + rise / 2 + 0.05, -D / 2 - 0.1); g.rotation.z = -s * ang; root.add(g);
    box([slope, 0.16, D + 0.55], [0, 0, 0], M.cut, g); box([slope + 0.06, 0.06, D + 0.62], [0, 0.11, 0.02], M.shingle, g); box([0.1, 0.24, D + 0.62], [s * (slope / 2), 0, 0.02], M.trim, g);
  }
  const gable = new THREE.Shape([[-X - 0.75, -0.04], [X + 0.75, -0.04], [0, rise + 0.06]].map(([x, y]) => new THREE.Vector2(x, y)));
  add(new THREE.ShapeGeometry(gable), M.wood, [0, 5.56, -D], root); for (const x of [-2.6, 0, 2.6]) box([0.12, (1 - Math.abs(x) / run) * rise - 0.2, 0.12], [x, 5.6 + ((1 - Math.abs(x) / run) * rise) / 2 - 0.1, -D + 0.2], M.wood);

  /* Windows and door on the back wall */
  const win = (x: number, y: number, w: number, h: number) => { box([w + 0.18, h + 0.18, 0.06], [x, y, -D + 0.05], M.trim); box([w, h, 0.02], [x, y, -D + 0.09], M.glass, root, false); box([0.045, h, 0.04], [x, y, -D + 0.11], M.trim); box([w, 0.045, 0.04], [x, y + h * 0.05, -D + 0.11], M.trim); box([w + 0.3, 0.06, 0.16], [x, y - h / 2 - 0.1, -D + 0.1], M.trim); };
  win(-3.45, 1.55, 1.15, 1.3); win(3.05, 1.8, 1.3, 0.85); win(-3.4, 4.35, 1.15, 1.2); win(3.72, 4.3, 1.1, 1.2); win(-3.7, -0.75, 0.9, 0.4);

  /* Living room */
  const rug = add(new THREE.PlaneGeometry(2.7, 1.7), M.rug, [-2.35, 0.115, -1.7], root, false); rug.rotation.x = -Math.PI / 2;
  soft([2.1, 0.3, 0.85], [-2.3, 0.42, -2.95], M.sofa); soft([2.1, 0.55, 0.24], [-2.3, 0.78, -3.3], M.sofa, root, 0.1); for (const s of [-1, 1]) { soft([0.22, 0.55, 0.9], [-2.3 + s * 1.08, 0.5, -2.95], M.sofa, root, 0.09); soft([0.9, 0.16, 0.7], [-2.3 + s * 0.46, 0.62, -2.87], M.sofa, root, 0.07); soft([0.42, 0.4, 0.14], [-2.3 + s * 0.72, 0.88, -3.08], M.cushion, root, 0.07).rotation.x = -0.2; }
  soft([1.1, 0.06, 0.55], [-2.35, 0.5, -1.55], M.walnut); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box([0.05, 0.38, 0.05], [-2.35 + a * 0.46, 0.29, -1.55 + b * 0.2], M.walnut);
  cyl(0.16, 0.03, [-4.1, 0.12, -3.2], M.dark); cyl(0.015, 1.5, [-4.1, 0.85, -3.2], M.dark); cyl(0.2, 0.28, [-4.1, 1.7, -3.2], M.linen, root, 0.14);
  
  /* Kitchen */
  box([2.6, 0.82, 0.6], [3.1, 0.52, -D + 0.34], M.cabinet); box([2.66, 0.06, 0.66], [3.1, 0.96, -D + 0.36], M.stone); for (let i = 0; i < 4; i++) { box([0.6, 0.66, 0.02], [2.13 + i * 0.645, 0.52, -D + 0.655], M.white); box([0.2, 0.02, 0.03], [2.13 + i * 0.645, 0.8, -D + 0.68], M.dark); }
  soft([0.72, 1.75, 0.66], [1.42, 0.98, -D + 0.36], M.steel, root, 0.03); box([0.02, 0.5, 0.04], [1.7, 1.2, -D + 0.71], M.dark);
  box([1.7, 0.8, 0.62], [2.9, 0.5, -1.45], M.throwc); box([1.9, 0.06, 0.8], [2.9, 0.93, -1.45], M.stone); for (const x of [2.5, 3.3]) { cyl(0.008, 0.75, [x, 2.4, -1.45], M.dark); cyl(0.15, 0.17, [x, 1.98, -1.45], M.dark, root, 0.06); cyl(0.15, 0.05, [x, 0.66, -0.78], M.walnut); cyl(0.02, 0.55, [x, 0.38, -0.78], M.dark); cyl(0.13, 0.02, [x, 0.12, -0.78], M.dark); }
  /* Bedroom */
  soft([1.75, 0.26, 2.0], [-2.1, 3.22, -2.65], M.walnut); soft([1.7, 0.26, 1.95], [-2.1, 3.42, -2.62], M.linen, root, 0.1); soft([1.76, 0.16, 1.15], [-2.1, 3.52, -2.2], M.throwc, root, 0.07); box([1.9, 0.85, 0.08], [-2.1, 3.6, -D + 0.12], M.walnut); for (const s of [-1, 1]) soft([0.66, 0.2, 0.4], [-2.1 + s * 0.4, 3.62, -3.3], M.white, root, 0.1);
  soft([0.45, 0.5, 0.42], [-0.72, 3.26, -3.4], M.walnut, root, 0.02); cyl(0.09, 0.18, [-0.72, 3.6, -3.4], M.pot); cyl(0.14, 0.2, [-0.72, 3.8, -3.4], M.linen, root, 0.1);
  /* Study */
  box([1.7, 0.05, 0.65], [1.55, 3.72, -3.35], M.walnut); for (const s of [-1, 1]) box([0.05, 0.7, 0.6], [1.55 + s * 0.78, 3.36, -3.35], M.walnut); box([0.75, 0.45, 0.03], [1.55, 4.05, -3.5], M.screen); box([0.1, 0.12, 0.1], [1.55, 3.79, -3.5], M.dark);
  soft([0.5, 0.08, 0.5], [1.55, 3.45, -2.6], M.sofa, root, 0.04); soft([0.5, 0.55, 0.07], [1.55, 3.8, -2.36], M.sofa, root, 0.03); cyl(0.03, 0.4, [1.55, 3.22, -2.6], M.dark); cyl(0.24, 0.04, [1.55, 3.03, -2.6], M.dark);
  for (const y of [4.55, 4.95]) { box([1.2, 0.04, 0.24], [1.4, y, -D + 0.14], M.walnut); let x = 0.9; while (x < 1.85) { const w = 0.05 + rand() * 0.05, h = 0.2 + rand() * 0.1; box([w, h, 0.16], [x, y + 0.02 + h / 2, -D + 0.14], [M.throwc, M.linen, M.sofa, M.walnut, M.pot][Math.floor(rand() * 5)]); x += w + 0.008; } }
  cyl(0.2, 0.34, [3.95, 3.17, -3.2], M.pot, root, 0.24); for (let i = 0; i < 15; i++) { const l = add(new THREE.SphereGeometry(0.17, 8, 6), M.leaf, [3.95, 3.4, -3.2]); const a = i * 2.4, t = 0.25 + rand() * 0.6; l.scale.set(0.35, 2.1, 0.12); l.rotation.set(Math.cos(a) * t, a, Math.sin(a) * t); l.position.add(new THREE.Vector3(-Math.sin(a) * t * 0.35, 0.3, Math.cos(a) * t * 0.2)); }
  /* Basement */
  cyl(0.34, 1.5, [2.5, -1.75, -2.7], M.white); cyl(0.35, 0.05, [2.5, -0.98, -2.7], M.unitD); pipe([[2.38, -0.95, -2.7], [2.38, -0.2, -2.7]], 0.025, M.copper); pipe([[2.62, -0.95, -2.7], [2.62, -0.2, -2.7]], 0.025, M.copper);
  for (const y of [-2.35, -1.75, -1.15]) box([1.2, 0.04, 0.45], [3.9, y, -3.4], M.steel); for (const s of [-1, 1]) box([0.04, 1.6, 0.04], [3.9 + s * 0.58, -1.8, -3.2], M.steel); [[3.6, -2.13, 0.5], [4.15, -2.16, 0.42], [3.75, -1.54, 0.6], [4.2, -1.56, 0.34]].forEach(([x, y, w]) => box([w, 0.38, 0.38], [x, y, -3.4], M.box));

  /* ---------------- Equipment ---------------- */
  const grp = () => { const g = new THREE.Group(); root.add(g); return g; };
  const ducts = grp(), furnace = grp(), handler = grp(), acUnit = grp(), hpUnit = grp(), mini = grp(), lineset = grp();
  const seam = (s: V, p: V, axis: 0 | 1) => { box(s, p, M.galv, ducts); const n = Math.floor(s[axis] / 0.75); for (let i = 1; i <= n; i++) { const q: V = [...p], z: V = [s[0] + 0.05, s[1] + 0.05, s[2] + 0.05]; q[axis] = p[axis] - s[axis] / 2 + (i * s[axis]) / (n + 1); z[axis] = 0.04; box(z, q, M.galvD, ducts); } };
  const grille = (w: number, h: number, p: V, floor = false) => { box(floor ? [w, 0.03, h] : [w, h, 0.03], p, M.white, ducts); for (let i = 0; i < 6; i++) { const o = -h / 2 + 0.05 + (i * (h - 0.1)) / 5; box(floor ? [w - 0.06, 0.02, 0.015] : [w - 0.06, 0.015, 0.02], floor ? [p[0], p[1] + 0.015, p[2] + o] : [p[0], p[1] + o, p[2] + 0.02], M.dark, ducts, false); } };
  seam([8.9, 0.34, 0.5], [0, -0.66, -0.5], 0); box([0.7, 0.3, 1.0], [-0.75, -0.68, -1.1], M.galv, ducts);
  for (const s of [-1, 1]) { seam([0.2, 4.2, 0.44], [s * (X + 0.16), 1.33, -0.17], 1); box([0.5, 0.28, 0.44], [s * (X - 0.02), -0.66, -0.35], M.galv, ducts); grille(0.02, 0.3, [s * (X - 0.02), 3.3, -0.27]); box([0.03, 0.34, 0.5], [s * (X - 0.01), 3.32, -0.3], M.white, ducts); box([0.42, 0.5, 0.24], [s * 3.4, -0.4, -0.6], M.galv, ducts); grille(0.62, 0.3, [s * 3.4, 0.12, -0.6], true); }
  grille(0.95, 0.62, [0.92, 0.62, -D + 0.06]); seam([0.6, 2.1, 0.34], [0.55, -1.25, -3.1], 1); box([1.3, 0.42, 0.42], [0.1, -2.32, -2.6], M.galv, ducts); box([0.2, 0.5, 0.75], [-0.28, -2.28, -2.0], M.galv, ducts);

  const FZ = -1.55;
  box([0.78, 0.36, 0.72], [-0.75, -0.85, FZ], M.galv, furnace); box([0.8, 1.5, 0.78], [-0.75, -1.82, FZ], M.unit, furnace); box([0.72, 0.6, 0.02], [-0.75, -1.45, FZ + 0.4], M.white, furnace); box([0.72, 0.68, 0.02], [-0.75, -2.16, FZ + 0.4], M.white, furnace); box([0.3, 0.05, 0.03], [-0.75, -1.78, FZ + 0.41], M.dark, furnace); cyl(0.06, 0.02, [-0.75, -1.4, FZ + 0.42], M.black, furnace).rotation.x = Math.PI / 2;
  box([0.86, 0.03, 0.76], [-0.75, -1.05, FZ], M.galvD, furnace);
  pipe([[-1.05, -1.2, FZ - 0.2], [-1.45, -1.2, FZ - 0.2], [-1.45, -0.95, FZ - 0.6], [-4.55, -0.86, FZ - 0.6], [-4.75, -0.86, FZ - 0.6]], 0.055, M.pvc, furnace); pipe([[-4.55, -0.86, FZ - 0.6], [-4.55, 0.35, FZ - 0.6], [-5.15, 0.35, FZ - 0.6]], 0.055, M.pvc, furnace);
  pipe([[-0.35, -1.95, FZ + 0.1], [0.05, -1.95, FZ + 0.1], [0.05, -0.2, FZ + 0.1]], 0.028, M.gas, furnace);
  box([0.76, 1.75, 0.74], [-0.75, -1.72, FZ], M.unit, handler); box([0.7, 0.8, 0.02], [-0.75, -1.28, FZ + 0.38], M.white, handler); box([0.7, 0.75, 0.02], [-0.75, -2.12, FZ + 0.38], M.white, handler); box([0.24, 0.04, 0.03], [-0.75, -1.7, FZ + 0.39], M.dark, handler); box([0.66, 0.2, 0.6], [-0.75, -0.78, FZ], M.galv, handler);
  box([0.2, 0.27, 0.035], [-0.35, 1.62, -D + 0.02], M.white); box([0.13, 0.1, 0.04], [-0.35, 1.67, -D + 0.022], M.screen);

  const fans: T.Object3D[] = [];
  const cage = (g: T.Group, h: number, y0: number) => {
    soft([1.12, h, 1.12], [6.25, y0 + h / 2, -1.7], M.unitD, g, 0.12);
    const n = Math.round(h / 0.075); for (let i = 1; i < n; i++) soft([1.17, 0.032, 1.17], [6.25, y0 + (i * h) / n, -1.7], M.unit, g, 0.016);
    soft([1.18, 0.09, 1.18], [6.25, y0 + h, -1.7], M.unit, g, 0.04); soft([1.18, 0.1, 1.18], [6.25, y0 + 0.04, -1.7], M.unit, g, 0.04);
    for (const [a, b] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) box([0.09, h, 0.09], [6.25 + a * 0.55, y0 + h / 2, -1.7 + b * 0.55], M.unit, g);
    cyl(0.46, 0.02, [6.25, y0 + h + 0.05, -1.7], M.black, g); const f = new THREE.Group(); f.position.set(6.25, y0 + h + 0.075, -1.7); g.add(f); for (let i = 0; i < 4; i++) { const b = box([0.4, 0.012, 0.15], [0.2, 0, 0], M.unitD, undefined, false); const h2 = new THREE.Group(); h2.rotation.y = (i * Math.PI) / 2; h2.add(b); f.add(h2); } fans.push(f);
    for (let r = 0.12; r < 0.5; r += 0.09) { const t = add(new THREE.TorusGeometry(r, 0.008, 6, 40), M.unit, [6.25, y0 + h + 0.11, -1.7], g, false); t.rotation.x = Math.PI / 2; } for (let i = 0; i < 4; i++) { const b = box([0.98, 0.014, 0.018], [6.25, y0 + h + 0.11, -1.7], M.unit, g, false); b.rotation.y = (i * Math.PI) / 4; }
  };
  soft([1.6, 0.12, 1.6], [6.25, G + 0.05, -1.7], M.concrete, root, 0.03);
  cage(acUnit, 0.98, G + 0.11); for (const [a, b] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) box([0.1, 0.22, 0.1], [6.25 + a * 0.45, G + 0.2, -1.7 + b * 0.45], M.dark, hpUnit); cage(hpUnit, 1.2, G + 0.3);
  pipe([[5.7, 0.05, -1.9], [5.15, 0.05, -1.9], [4.5, 0.05, -1.9], [4.4, -0.24, -2.1], [-0.2, -0.3, -2.1], [-0.2, -0.85, FZ]], 0.05, M.dark, lineset); pipe([[5.7, -0.04, -1.8], [5.0, -0.04, -1.8], [4.4, -0.32, -2.0], [-0.1, -0.38, -2.0], [-0.1, -0.92, FZ]], 0.022, M.copper, lineset);
  /* Ductless */
  soft([1.15, 0.86, 0.42], [6.0, G + 0.72, -1.2], M.white, mini, 0.05); for (const s of [-1, 1]) box([0.1, 0.2, 0.42], [6.0 + s * 0.4, G + 0.2, -1.2], M.dark, mini); cyl(0.34, 0.02, [5.85, G + 0.72, -0.985], M.black, mini).rotation.x = Math.PI / 2;
  const mf = new THREE.Group(); mf.position.set(5.85, G + 0.72, -0.965); mini.add(mf); for (let i = 0; i < 3; i++) { const h2 = new THREE.Group(); h2.rotation.z = (i * Math.PI * 2) / 3; h2.add(box([0.3, 0.14, 0.012], [0.15, 0, 0], M.unitD, undefined, false)); mf.add(h2); } mf.userData.z = true; fans.push(mf);
  for (let r = 0.08; r < 0.36; r += 0.055) add(new THREE.TorusGeometry(r, 0.007, 6, 36), M.white, [5.85, G + 0.72, -0.945], mini, false); for (let i = 0; i < 7; i++) box([0.2, 0.02, 0.01], [6.4, G + 0.5 + i * 0.07, -0.985], M.unitD, mini, false);
  const heads: V[] = [[-1.95, 2.0, -D + 0.2], [-1.75, 4.95, -D + 0.2], [2.5, 4.98, -D + 0.2]];
  heads.forEach(([x, y, z]) => { soft([1.15, 0.36, 0.28], [x, y, z], M.white, mini, 0.07); box([1.0, 0.045, 0.12], [x, y - 0.16, z + 0.09], M.dark, mini, false); box([0.08, 0.015, 0.01], [x + 0.42, y - 0.03, z + 0.145], M.dark, mini, false); });
  soft([0.13, 5.0, 0.12], [X + W + 0.07, 2.35, -0.75], M.white, mini, 0.03); soft([0.9, 0.12, 0.12], [5.35, 0.05, -0.9], M.white, mini, 0.03);
  pipe([[X + W, 2.87, 0.03], [-1.95, 2.87, 0.03]], 0.04, M.copper, mini); pipe([[X + W, 5.5, 0.03], [-1.75, 5.5, 0.03]], 0.04, M.copper, mini);

  /* ---------------- Moving air ---------------- */
  const arrow = new THREE.Shape(); ([[-0.13, -0.13], [0.03, 0], [-0.13, 0.13], [-0.03, 0.13], [0.14, 0], [-0.03, -0.13]] as [number, number][]).forEach(([x, y], i) => (i ? arrow.lineTo(x, y) : arrow.moveTo(x, y)));
  const arrowGeo = new THREE.ExtrudeGeometry(arrow, { depth: 0.02, bevelEnabled: false }); arrowGeo.translate(0, 0, -0.01);
  const kinds = { cool: theme.cool, warm: theme.warm, air: theme.air };
  type Flow = { pts: V[]; kind: keyof typeof kinds; scale?: number };
  const ductedRooms = (k: 'cool' | 'warm'): Flow[] => {
    const hot = k === 'warm';
    return [
      { kind: k, pts: hot ? [[-3.4, 0.35, -0.6], [-3.5, 1.6, -1.35], [-3.0, 2.38, -1.4], [-1.7, 2.42, -1.8], [-0.6, 1.95, -2.4]] : [[-3.4, 0.35, -0.6], [-3.55, 1.5, -1.35], [-2.9, 2.2, -1.4], [-1.8, 1.75, -1.6], [-1.0, 1.05, -2.0]] },
      { kind: k, pts: hot ? [[3.4, 0.35, -0.6], [3.85, 1.5, -0.9], [3.6, 2.38, -1.0], [2.4, 2.42, -1.7], [1.5, 2.0, -2.4]] : [[3.4, 0.35, -0.6], [3.9, 1.5, -0.9], [3.3, 2.15, -1.0], [2.2, 1.75, -1.7], [1.5, 1.3, -2.3]] },
      { kind: k, pts: hot ? [[-4.4, 3.35, -0.35], [-4.0, 4.1, -0.5], [-3.5, 5.0, -0.9], [-2.0, 5.15, -1.4], [-0.7, 4.7, -1.6]] : [[-4.4, 3.35, -0.35], [-3.8, 4.3, -0.5], [-2.9, 4.85, -0.9], [-1.7, 4.5, -1.2], [-0.6, 3.85, -1.4]] },
      { kind: k, pts: hot ? [[4.4, 3.35, -0.35], [4.0, 4.1, -0.5], [3.5, 5.0, -0.9], [2.0, 5.15, -1.4], [0.9, 4.7, -1.6]] : [[4.4, 3.35, -0.35], [3.8, 4.3, -0.5], [2.9, 4.85, -0.9], [1.9, 4.5, -1.2], [0.9, 3.85, -1.4]] },
      { kind: 'air', pts: [[-0.7, 0.75, -2.2], [0.1, 0.6, -2.6], [0.85, 0.62, -3.3]] }, { kind: 'air', pts: [[2.3, 1.35, -2.4], [1.7, 0.85, -2.7], [1.05, 0.62, -3.3]] },
      { kind: k, pts: [[-1.2, -0.66, -0.2], [-4.2, -0.66, -0.2]], scale: 0.75 }, { kind: k, pts: [[-0.3, -0.66, -0.2], [4.2, -0.66, -0.2]], scale: 0.75 },
      { kind: k, pts: [[-X - 0.16, -0.35, 0.1], [-X - 0.16, 3.2, 0.1]], scale: 0.62 }, { kind: k, pts: [[X + 0.16, -0.35, 0.1], [X + 0.16, 3.2, 0.1]], scale: 0.62 },
    ];
  };
  const outUp = (y: number): Flow[] => [-0.3, 0.3].map((d) => ({ kind: 'air' as const, pts: [[6.25 + d, y, -1.5], [6.25 + d * 1.5, y + 1, -1.45], [6.25 + d * 2.3, y + 1.9, -1.4]] as V[] }));
  const outIn = (y: number): Flow[] => [{ kind: 'air', pts: [[8.3, y, -1.2], [7.6, y, -1.25], [6.95, y, -1.35]] }];
  const flueOut: Flow = { kind: 'air', pts: [[-5.25, 0.36, -2.1], [-5.8, 0.6, -2.1], [-6.2, 1.2, -2.1]], scale: 0.8 };
  const flows: Record<SystemId, Record<Season, Flow[]>> = {
    'ac-furnace': { summer: [...ductedRooms('cool'), ...outUp(1.05), ...outIn(0.35)], winter: [...ductedRooms('warm'), flueOut] },
    'heat-pump': { summer: [...ductedRooms('cool'), ...outUp(1.45), ...outIn(0.65)], winter: [...ductedRooms('warm'), ...outUp(1.45), ...outIn(0.65)] },
    'dual-fuel': { summer: [...ductedRooms('cool'), ...outUp(1.45), ...outIn(0.65)], winter: [...ductedRooms('warm'), ...outUp(1.45), ...outIn(0.65), flueOut] },
    ductless: {
      summer: [...heads.flatMap(([x, y]) => [-1, 1].map((s) => ({ kind: 'cool' as const, pts: [[x + s * 0.25, y - 0.28, -3.2], [x + s * 0.9, y - 0.25, -2.4], [x + s * 1.45, y - 0.7, -1.6], [x + s * 1.65, y - 1.5, -1.2]] as V[] }))), { kind: 'air', pts: [[5.85, 0.47, -0.8], [5.85, 0.42, 0.1], [6.0, 0.3, 1.0]] }, { kind: 'air', pts: [[6.3, 0.47, -0.8], [6.9, 0.5, -0.4], [7.7, 0.6, -0.2]] }],
      winter: [...heads.flatMap(([x, y]) => [-1, 1].map((s) => ({ kind: 'warm' as const, pts: [[x + s * 0.2, y - 0.3, -3.2], [x + s * 0.35, y - 1.2, -2.3], [x + s * 0.95, y - 1.85, -1.4], [x + s * 1.6, y - 1.45, -1.1], [x + s * 1.75, y - 0.6, -1.1]] as V[] }))), { kind: 'air', pts: [[5.85, 0.47, -0.8], [5.85, 0.42, 0.1], [6.0, 0.3, 1.0]] }, { kind: 'air', pts: [[6.3, 0.47, -0.8], [6.9, 0.5, -0.4], [7.7, 0.6, -0.2]] }],
    },
  };
  const flowMat = Object.fromEntries(Object.entries(kinds).map(([k, c]) => [k, new THREE.MeshBasicMaterial({ color: c, toneMapped: false, side: THREE.DoubleSide, fog: false })])) as Record<keyof typeof kinds, T.MeshBasicMaterial>;
  let live: { mesh: T.InstancedMesh; curve: T.CatmullRomCurve3; n: number; scale: number }[] = [];
  const airGroup = grp(), o = new THREE.Object3D();
  const placeAir = (phase: number, grow = 1) => live.forEach(({ mesh, curve, n, scale }) => {
    for (let i = 0; i < n; i++) { const t = (i / n + phase / n) % 1, p = curve.getPointAt(t), d = curve.getTangentAt(t), edge = Math.min(1, t * 7, (1 - t) * 7 + 0.25); o.position.copy(p); o.rotation.set(0, 0, Math.atan2(d.y, d.x)); o.scale.setScalar(Math.max(0.001, edge * scale * grow * 1.12)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }
    mesh.instanceMatrix.needsUpdate = true;
  });

  /* ---------------- State ---------------- */
  let system: SystemId = 'ac-furnace', season: Season = 'summer', turn = 0, run2 = 0;
  const lawnTo = { summer: new THREE.Color('#7f9563'), winter: new THREE.Color('#dfe5e4') };
  function set(sys: SystemId, sea: Season) {
    system = sys; season = sea; const is = (...a: SystemId[]) => a.includes(sys);
    ducts.visible = lineset.visible = !is('ductless'); furnace.visible = is('ac-furnace', 'dual-fuel'); handler.visible = is('heat-pump'); acUnit.visible = is('ac-furnace'); hpUnit.visible = is('heat-pump', 'dual-fuel'); mini.visible = is('ductless');
    live.forEach(({ mesh }) => { airGroup.remove(mesh); mesh.dispose(); });
    live = flows[sys][sea].map(({ pts, kind, scale = 1 }) => { const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n = Math.max(3, Math.round(curve.getLength() / (0.5 * scale))); const mesh = new THREE.InstancedMesh(arrowGeo, flowMat[kind], n); mesh.frustumCulled = false; airGroup.add(mesh); return { mesh, curve, n, scale }; });
    const from = M.grass.color.clone(), to = lawnTo[sea], outdoorRuns = !(sys === 'ac-furnace' && sea === 'winter'), my = ++run2;
    placeAir(0);
    // Air moves for about five seconds after a change, then rests, so nothing loops while people read.
    tween(5200, (k) => { if (my !== run2) return; M.grass.color.copy(from).lerp(to, Math.min(1, k * 2.2)); placeAir(k * 9, Math.min(1, 0.35 + k * 3)); if (outdoorRuns) { turn = k * 26; fans.forEach((f) => (f.userData.z ? (f.rotation.z = -turn) : (f.rotation.y = turn))); } });
  }

  const v = new THREE.Vector3();
  /** Pin positions as percentages of the picture. */
  const pins = () => Object.fromEntries(Object.entries(PIN_AT[system]).map(([id, p]) => { v.set(...p).project(camera); return [id, [Math.round((v.x + 1) * 5000) / 100, Math.round((1 - v.y) * 5000) / 100]]; })) as Record<string, [number, number]>;
  let onFrame: (() => void) | null = null;
  scene.onAfterRender = () => onFrame?.();
  draw();
  return { set, pins, watch(fn: () => void) { onFrame = fn; }, get season() { return season; } };
}
