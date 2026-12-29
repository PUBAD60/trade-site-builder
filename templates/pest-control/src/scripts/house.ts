/** The cutaway house. Pure geometry: no files to load. Units are roughly metres. +z faces the visitor. */
import type * as T from 'three';
import type { SceneKit } from '@core/client/scene';
import { frames } from '../lib/house-view';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface HouseApi { select(room: string | null): void; treat(on: boolean): void }

export function buildHouse({ THREE, scene, renderer, draw, tween }: SceneKit): HouseApi {
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  renderer.toneMappingExposure = 0.98;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42; pm.dispose();

  // ---------- surfaces drawn on small canvases
  const tex = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')!);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const shade = (hex: string, d: number) => { const n = new THREE.Color(hex).convertLinearToSRGB(); const f = (v: number) => Math.round(Math.max(0, Math.min(1, v + d)) * 255); return `rgb(${f(n.r)},${f(n.g)},${f(n.b)})`; };
  const noise = (g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() > 0.5 ? `rgba(0,0,0,${a * rnd()})` : `rgba(255,255,255,${a * rnd()})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } };
  const planks = (base: string, rx: number, ry: number) => tex(512, 512, (g) => { for (let y = 0; y < 8; y++) { let x = -rnd() * 200; while (x < 512) { const w = 180 + rnd() * 180; g.fillStyle = shade(base, (rnd() - 0.5) * 0.09); g.fillRect(x, y * 64, w, 64); g.strokeStyle = 'rgba(40,22,8,.13)'; for (let k = 0; k < 5; k++) { g.beginPath(); const yy = y * 64 + 6 + rnd() * 52; g.moveTo(x, yy); g.bezierCurveTo(x + w * 0.3, yy + rnd() * 8 - 4, x + w * 0.6, yy + rnd() * 8 - 4, x + w, yy); g.stroke(); } g.fillStyle = 'rgba(30,16,6,.38)'; g.fillRect(x + w - 1.5, y * 64, 1.5, 64); x += w; } g.fillStyle = 'rgba(30,16,6,.38)'; g.fillRect(0, y * 64, 512, 1.5); } }, rx, ry);
  const tiles = (base: string, line: string, n: number, rx: number, ry: number, brick = false) => tex(512, 512, (g) => { g.fillStyle = line; g.fillRect(0, 0, 512, 512); const s = 512 / n, hh = brick ? s / 2 : s; for (let y = 0; y * hh < 512; y++) for (let x = -1; x < n; x++) { g.fillStyle = shade(base, (rnd() - 0.5) * 0.025); g.fillRect(x * s + (brick && y % 2 ? s / 2 : 0) + 2, y * hh + 2, s - 4, hh - 4); } }, rx, ry);
  const lap = tex(64, 256, (g) => { for (let y = 0; y < 8; y++) { const l = g.createLinearGradient(0, y * 32, 0, y * 32 + 32); l.addColorStop(0, '#7f93a3'); l.addColorStop(0.14, '#b9c8d3'); l.addColorStop(1, '#adbdc9'); g.fillStyle = l; g.fillRect(0, y * 32, 64, 32); } }, 1, 2);
  const shingle = tex(512, 512, (g) => { g.fillStyle = '#4d545c'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) { g.fillStyle = shade('#59616a', (rnd() - 0.5) * 0.13); g.fillRect(x * 60 + (y % 2) * 30 + 1, y * 32, 58, 30); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x * 60 + (y % 2) * 30, y * 32 + 29, 60, 3); } noise(g, 512, 512, 5000, 0.14); }, 3, 2);
  const lawn = tex(512, 512, (g) => { g.fillStyle = '#6f8f4c'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 15000; i++) { const x = rnd() * 512, y = rnd() * 512; g.strokeStyle = `hsla(${82 + rnd() * 26},${28 + rnd() * 22}%,${27 + rnd() * 24}%,.55)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 4 - 2, y - 3 - rnd() * 6); g.stroke(); } }, 5, 4);
  const soil = tex(256, 256, (g) => { g.fillStyle = '#8b7355'; g.fillRect(0, 0, 256, 256); noise(g, 256, 256, 9000, 0.3); }, 5, 1);
  const concrete = tex(256, 256, (g) => { g.fillStyle = '#c2c3c0'; g.fillRect(0, 0, 256, 256); noise(g, 256, 256, 7000, 0.1); }, 2, 2);
  const fluff = tex(256, 256, (g) => { g.fillStyle = '#d9a3a0'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = `hsla(${rnd() * 14},${40 + rnd() * 18}%,${68 + rnd() * 18}%,.5)`; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 3 + rnd() * 9, 0, 7); g.fill(); } }, 3, 2);

  type M = T.MeshStandardMaterial;
  const mat = (color: string | T.Texture, roughness = 0.8, metalness = 0): M => new THREE.MeshStandardMaterial(typeof color === 'string' ? { color, roughness, metalness } : { map: color, roughness, metalness });
  const m = {
    cut: mat('#f4f1ea', 0.9), siding: mat(lap, 0.75), white: mat('#f3f3f0', 0.55), stud: mat(planks('#d3a974', 1, 0.3), 0.8), oak: mat(planks('#b98a5a', 1.6, 1.3), 0.5), beam: mat('#b98c58', 0.85),
    kitchenWall: mat('#dfe7e4', 0.9), livingWall: mat('#e9e2d4', 0.9), bedWall: mat('#cfdae6', 0.9), garageWall: mat('#e3e3df', 0.9), bathTile: mat(tiles('#e9eef0', '#c6d0d4', 6, 1.6, 1.6, true), 0.28), bathFloor: mat(tiles('#7c95a3', '#5f7683', 6, 1.6, 2.4), 0.35), splash: mat(tiles('#f5f7f6', '#cbd3d2', 6, 2.6, 0.8, true), 0.25),
    navy: mat('#294269', 0.5), cabinet: mat('#38577f', 0.5), stone: mat('#f0efec', 0.25), steel: mat('#b9bfc4', 0.3, 0.75), dark: mat('#24282e', 0.4), brass: mat('#b89049', 0.35, 0.8), linen: mat('#f6f3ec', 0.95), blanket: mat('#5b7a99', 0.95), sofa: mat('#6d7f74', 0.95), rug: mat('#d9cbb2', 1), wood: mat('#8f6238', 0.6), walnut: mat('#6b4629', 0.55), card: mat('#c49b6a', 0.9), concrete: mat(concrete, 0.9), soil: mat(soil, 1), grass: mat(lawn, 1), roof: mat(shingle, 0.95), fluff: mat(fluff, 1), leaf: mat('#4f7043', 0.95), leaf2: mat('#5a7d47', 0.95), trunk: mat('#77604a', 1), glass: new THREE.MeshStandardMaterial({ color: '#bcd7e6', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.55 }), lampshade: new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffdf9e', emissiveIntensity: 0.5, roughness: 0.9 }), copper: mat('#c07b4d', 0.35, 0.7), red: mat('#b4483b', 0.6), pvc: mat('#eceeed', 0.4),
  };
  const add = (g: T.BufferGeometry, mt: T.Material, x: number, y: number, z: number, o: { cast?: boolean; rx?: number; ry?: number; rz?: number; to?: T.Object3D } = {}) => { const k = new THREE.Mesh(g, mt); k.position.set(x, y, z); k.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0); k.castShadow = o.cast ?? true; k.receiveShadow = true; (o.to ?? scene).add(k); return k; };
  /** box from corner to corner */
  const slab = (x1: number, x2: number, y1: number, y2: number, z1: number, z2: number, mt: T.Material, o = {}) => add(new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1), mt, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, o);
  /** soft-edged box: centre x, bottom y, centre z */
  const soft = (w: number, h: number, d: number, x: number, y: number, z: number, mt: T.Material, r = 0.03, o = {}) => add(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), mt, x, y + h / 2, z, o);
  const rod = (r: number, h: number, x: number, y: number, z: number, mt: T.Material, o: any = {}) => add(new THREE.CylinderGeometry(o.r2 ?? r, r, h, 20), mt, x, y + h / 2, z, o);

  // ---------- light
  const sun = new THREE.DirectionalLight('#fff1dc', 3.1); sun.position.set(5.5, 9.5, 13); sun.target.position.set(0, 2.5, 0); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -7, near: 2, far: 34 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06; sun.shadow.radius = 5;
  scene.add(sun, sun.target, new THREE.HemisphereLight('#e8f1ff', '#b7a78c', 0.9));

  // ---------- ground and sky: a real lawn running to a soft Florida sky, not a model on a table
  const far = lawn.clone(); far.repeat.set(30, 24); far.needsUpdate = true;
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(80, 64), new THREE.MeshStandardMaterial({ map: far, roughness: 1 })); yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0, -8); yard.receiveShadow = true; scene.add(yard);
  const skyTex = tex(1024, 512, (g) => {
    const l = g.createLinearGradient(0, 0, 0, 512); l.addColorStop(0, '#6fa7d8'); l.addColorStop(0.5, '#a9cdea'); l.addColorStop(0.74, '#e3eef3'); l.addColorStop(1, '#dfe8dc'); g.fillStyle = l; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 14; i++) { const x = rnd() * 1024, y = 90 + rnd() * 140, w = 120 + rnd() * 200; const c = g.createRadialGradient(x, y, 0, x, y, w / 2); c.addColorStop(0, 'rgba(255,255,255,.55)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, w / 2, w / 6, 0, 0, 7); g.fill(); }
    // far tree line: oaks and a few palms
    g.fillStyle = 'rgba(92,118,84,.75)'; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 1024; x += 6) g.lineTo(x, 392 - Math.abs(Math.sin(x / 37)) * 14 - Math.abs(Math.sin(x / 11)) * 5 - rnd() * 3); g.lineTo(1024, 512); g.fill();
    g.strokeStyle = 'rgba(80,104,74,.8)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = 40 + rnd() * 940, h = 40 + rnd() * 30; g.beginPath(); g.moveTo(x, 395); g.quadraticCurveTo(x + 4, 395 - h / 2, x + 2, 395 - h); g.stroke(); for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; g.beginPath(); g.moveTo(x + 2, 395 - h); g.quadraticCurveTo(x + 2 + Math.cos(a) * 12, 395 - h - 8, x + 2 + Math.cos(a) * 20, 395 - h + 6 + Math.abs(Math.sin(a)) * 4); g.stroke(); } }
  });
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(60, 60, 34, 48, 1, true, Math.PI * 0.6, Math.PI * 0.8), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, toneMapped: false }));
  sky.position.set(0, 12.2, 20); scene.add(sky);
  slab(2.75, 5.2, 0.0, 0.03, 2.3, 16, m.concrete, { cast: false });

  const F = 2.1, B = -2.3; // cut face and back wall
  // ---------- under the house
  slab(-4.1, 2.5, 0.0, 0.03, B, F, m.soil, { cast: false });
  slab(-4.12, 2.5, 0.02, 0.5, B - 0.02, B + 0.16, m.concrete); slab(-4.14, -3.96, 0.02, 0.5, B, F, m.concrete);
  for (const x of [-2.7, -1.1, 0.6, 2.2]) for (const z of [-1.2, 0.2, 1.6]) { slab(x - 0.16, x + 0.16, 0.02, 0.4, z - 0.16, z + 0.16, m.concrete); }
  for (const z of [-1.2, 0.2, 1.6]) slab(-4, 2.5, 0.4, 0.5, z - 0.06, z + 0.06, m.beam);
  add(new THREE.CylinderGeometry(0.05, 0.05, 5.6, 14), m.pvc, -1.1, 0.27, 0.9, { rz: Math.PI / 2 });
  // ---------- floors
  slab(-4.1, 2.5, 0.5, 0.64, B, F, m.beam); slab(-4.0, 2.42, 0.64, 0.72, B, F, m.oak);
  slab(-4.1, 2.5, 3.08, 3.28, B, F, m.cut);
  for (let x = -3.9; x < 2.4; x += 0.42) slab(x, x + 0.07, 3.1, 3.26, F - 0.02, F + 0.012, m.stud);
  slab(-4.0, 0.0, 3.28, 3.36, B, F, m.oak); slab(0.0, 2.42, 3.28, 3.36, B, F, m.bathFloor);
  slab(-4.1, 2.5, 5.62, 5.76, B, F, m.cut);
  // ---------- walls: outside siding, painted inside
  const back = (x1: number, x2: number, y1: number, y2: number, inner: T.Material) => { slab(x1, x2, y1, y2, B - 0.14, B, inner); slab(x1, x2, y1, y2, B - 0.2, B - 0.14, m.siding); };
  back(-4.1, -0.75, 0.72, 3.08, m.kitchenWall); back(-0.75, 2.5, 0.72, 3.08, m.livingWall); back(-4.1, 0, 3.36, 5.62, m.bedWall); back(0, 2.5, 3.36, 5.62, m.bathTile);
  const side = (x: number, y1: number, y2: number, inner: T.Material, dir: 1 | -1) => { slab(x - 0.06, x + 0.06, y1, y2, B, F, m.cut); slab(x + 0.06 * dir, x + 0.072 * dir, y1, y2, B, F, inner, { cast: false }); slab(Math.min(x - 0.1 * dir, x - 0.06 * dir), Math.max(x - 0.1 * dir, x - 0.06 * dir), y1 - 0.2, y2 + 0.16, B - 0.2, F, m.siding).receiveShadow = false; };
  side(-4.06, 0.72, 3.08, m.kitchenWall, 1); side(-4.06, 3.36, 5.62, m.bedWall, 1);
  side(2.46, 3.36, 5.62, m.bathTile, -1); slab(2.42, 2.62, 0.0, 3.08, B, F, m.cut); slab(2.405, 2.42, 0.72, 3.08, B, F, m.livingWall, { cast: false });
  // wall between bedroom and bathroom
  slab(-0.06, 0.06, 3.36, 5.62, B, F, m.cut); slab(0.06, 0.075, 3.36, 5.62, B, F, m.bathTile, { cast: false }); slab(-0.075, -0.06, 3.36, 5.62, B, F, m.bedWall, { cast: false });
  // the open wall: studs, insulation, pipe and wire
  slab(-0.92, -0.88, 0.72, 3.08, B, F, m.cut); slab(-0.62, -0.58, 0.72, 3.08, B, F, m.cut); slab(-0.935, -0.92, 0.72, 3.08, B, F, m.kitchenWall, { cast: false }); slab(-0.58, -0.565, 0.72, 3.08, B, F, m.livingWall, { cast: false });
  slab(-0.88, -0.62, 0.72, 3.08, F - 0.5, F - 0.42, m.fluff); slab(-0.88, -0.62, 0.72, 0.8, F - 0.42, F, m.stud); slab(-0.88, -0.62, 3.0, 3.08, F - 0.42, F, m.stud); slab(-0.88, -0.8, 0.8, 3.0, F - 0.4, F - 0.06, m.stud);
  rod(0.028, 2.2, -0.7, 0.8, F - 0.2, m.copper); rod(0.012, 2.2, -0.65, 0.8, F - 0.12, m.dark);
  // ---------- windows and doors on the back wall
  const win = (x: number, y: number, w: number, h: number) => { slab(x - w / 2 - 0.08, x + w / 2 + 0.08, y - 0.08, y + h + 0.08, B - 0.01, B + 0.05, m.white); slab(x - w / 2, x + w / 2, y, y + h, B + 0.05, B + 0.06, m.glass, { cast: false }); slab(x - 0.02, x + 0.02, y, y + h, B + 0.05, B + 0.08, m.white); slab(x - w / 2, x + w / 2, y + h / 2 - 0.02, y + h / 2 + 0.02, B + 0.05, B + 0.08, m.white); slab(x - w / 2 - 0.12, x + w / 2 + 0.12, y - 0.13, y - 0.08, B, B + 0.13, m.white); };
  win(-2.25, 1.78, 0.95, 0.85); win(-1.05, 4.2, 0.8, 1.05); win(0.75, 4.55, 0.6, 0.7);
  // ---------- kitchen
  soft(1.75, 0.86, 0.62, -2.05, 0.74, B + 0.34, m.cabinet, 0.015); soft(1.79, 0.06, 0.68, -2.05, 1.6, B + 0.36, m.stone, 0.01);
  for (const x of [-2.63, -2.05, -1.47]) { slab(x - 0.27, x + 0.27, 0.82, 1.54, B + 0.65, B + 0.67, m.cabinet); slab(x + 0.17, x + 0.19, 1.22, 1.42, B + 0.67, B + 0.7, m.brass); }
  slab(-2.94, -1.16, 1.66, 1.76, B, B + 0.02, m.splash, { cast: false }); 
  soft(0.5, 0.03, 0.4, -2.25, 1.645, B + 0.36, m.steel, 0.01); rod(0.018, 0.3, -2.25, 1.66, B + 0.14, m.steel); add(new THREE.TorusGeometry(0.09, 0.016, 10, 20, Math.PI), m.steel, -2.25, 1.96, B + 0.23, { ry: Math.PI / 2 });
  soft(0.78, 1.78, 0.72, -3.52, 0.73, B + 0.42, m.steel, 0.03); slab(-3.9, -3.14, 1.76, 1.775, B + 0.775, B + 0.785, m.dark, { cast: false }); slab(-3.24, -3.21, 1.2, 1.68, B + 0.78, B + 0.82, m.dark); slab(-3.24, -3.21, 1.84, 2.2, B + 0.78, B + 0.82, m.dark);
  soft(0.42, 0.72, 0.34, -1.3, 2.12, B + 0.18, m.cabinet, 0.012);
  // island with stools
  soft(1.35, 0.84, 0.58, -2.35, 0.73, 0.55, m.white, 0.015); soft(1.55, 0.06, 0.74, -2.35, 1.57, 0.55, m.walnut, 0.012);
  for (const x of [-2.72, -2.0]) { rod(0.17, 0.05, x, 1.24, 1.2, m.walnut); for (const [a, b] of [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]]) rod(0.014, 0.52, x + a, 0.73, 1.2 + b, m.dark); }
  rod(0.15, 0.09, -2.55, 1.63, 0.5, m.white, { r2: 0.2 }); for (const [a, b, c] of [[-0.06, 0, m.red], [0.06, 0.03, m.brass], [0, -0.07, m.red]] as const) add(new THREE.SphereGeometry(0.065, 16, 12), c, -2.55 + a, 1.76, 0.5 + b);
  for (const x of [-2.75, -1.95]) { rod(0.007, 0.5, x, 2.58, 0.55, m.dark, { cast: false }); add(new THREE.ConeGeometry(0.15, 0.16, 24, 1, true), m.navy, x, 2.5, 0.55); add(new THREE.SphereGeometry(0.045, 12, 10), m.lampshade, x, 2.44, 0.55, { cast: false }); }
  // ---------- living room
  soft(2.3, 0.02, 1.9, 0.95, 0.72, 0.35, m.rug, 0.01, { cast: false });
  soft(1.75, 0.3, 0.8, 0.95, 0.84, -1.5, m.sofa, 0.07); soft(1.75, 0.78, 0.24, 0.95, 0.84, -1.95, m.sofa, 0.08); for (const x of [0.08, 1.82]) soft(0.2, 0.55, 0.85, x, 0.84, -1.5, m.sofa, 0.07); for (const x of [0.55, 1.35]) soft(0.76, 0.16, 0.68, x, 1.12, -1.43, m.sofa, 0.06);
  soft(0.42, 0.36, 0.14, 0.42, 1.27, -1.62, m.linen, 0.06, { rx: -0.25 }); soft(0.38, 0.34, 0.14, 1.5, 1.27, -1.62, m.brass, 0.06, { rx: -0.25 });
  soft(1.0, 0.05, 0.52, 0.95, 1.08, 0.1, m.walnut, 0.02); for (const [a, b] of [[-0.42, -0.18], [0.42, -0.18], [-0.42, 0.18], [0.42, 0.18]]) rod(0.02, 0.35, 0.95 + a, 0.74, 0.1 + b, m.walnut); soft(0.26, 0.04, 0.18, 0.85, 1.13, 0.12, m.navy, 0.008);
  rod(0.14, 0.03, 2.1, 0.72, -1.7, m.dark); rod(0.013, 1.3, 2.1, 0.75, -1.7, m.dark); add(new THREE.CylinderGeometry(0.15, 0.23, 0.28, 28, 1, true), m.lampshade, 2.1, 2.12, -1.7);
  slab(0.42, 1.48, 1.98, 2.72, B, B + 0.04, m.walnut); slab(0.47, 1.43, 2.03, 2.67, B + 0.04, B + 0.045, m.linen, { cast: false }); add(new THREE.CircleGeometry(0.19, 32), m.navy, 0.78, 2.34, B + 0.05, { cast: false }); slab(0.92, 1.32, 2.12, 2.4, B + 0.045, B + 0.05, m.brass, { cast: false });
  rod(0.13, 0.26, -0.28, 0.72, -1.75, m.white, { r2: 0.17 }); for (let i = 0; i < 11; i++) { const a = i * 0.9; add(new THREE.SphereGeometry(0.15, 12, 10), i % 2 ? m.leaf : m.leaf2, -0.28 + Math.cos(a) * 0.11, 1.15 + i * 0.055, -1.75 + Math.sin(a) * 0.11).scale.set(0.5, 1.35, 0.22); }
  // ---------- bedroom
  soft(1.6, 0.24, 2.0, -2.75, 3.44, -1.2, m.walnut, 0.03); soft(1.56, 0.26, 1.96, -2.75, 3.64, -1.2, m.linen, 0.08); soft(1.62, 0.14, 1.25, -2.75, 3.8, -0.84, m.blanket, 0.06); soft(1.7, 1.02, 0.1, -2.75, 3.38, B + 0.08, m.walnut, 0.04);
  for (const x of [-3.13, -2.37]) soft(0.62, 0.16, 0.38, x, 3.9, -1.88, m.linen, 0.08, { rx: -0.2 });
  soft(0.46, 0.5, 0.4, -1.62, 3.37, -2.02, m.white, 0.02); slab(-1.82, -1.42, 3.62, 3.63, -1.82, -1.815, m.dark, { cast: false }); rod(0.05, 0.16, -1.62, 3.88, -2.02, m.navy); add(new THREE.CylinderGeometry(0.09, 0.14, 0.18, 24, 1, true), m.lampshade, -1.62, 4.13, -2.02);
  soft(1.0, 0.92, 0.45, -0.68, 3.37, 0.1, m.white, 0.015, { ry: -Math.PI / 2 }); for (const y of [3.66, 3.95]) slab(-0.915, -0.905, y, y + 0.008, -0.38, 0.58, m.dark, { cast: false });
  soft(1.9, 0.02, 1.2, -2.6, 3.355, 0.75, m.rug, 0.008, { cast: false });
  // ---------- bathroom
  soft(0.78, 0.55, 1.65, 1.97, 3.37, -1.4, m.white, 0.12); soft(0.6, 0.02, 1.42, 1.97, 3.905, -1.4, m.glass, 0.01, { cast: false });
  soft(0.8, 0.7, 0.46, 0.62, 3.37, -2.02, m.navy, 0.015); soft(0.84, 0.05, 0.5, 0.62, 4.07, -2.02, m.stone, 0.01); soft(0.4, 0.05, 0.3, 0.62, 4.11, -2.0, m.white, 0.02); rod(0.014, 0.18, 0.62, 4.12, -2.2, m.steel);
  add(new THREE.CylinderGeometry(0.17, 0.12, 0.36, 24), m.white, 0.55, 3.56, 0.0); add(new THREE.CylinderGeometry(0.22, 0.2, 0.06, 28), m.white, 0.55, 3.77, 0.0).scale.set(1.25, 1, 1); soft(0.2, 0.4, 0.42, 0.21, 3.72, 0.0, m.white, 0.04);
  soft(0.8, 0.02, 0.5, 1.4, 3.355, 0.5, m.linen, 0.008, { cast: false });
  // ---------- roof and attic
  const R = 7.72, E = 5.72, over = 0.34; const run = -B + 0.2, len = Math.hypot(run + over, R - E), ang = Math.atan2(R - E, run + over);
  add(new THREE.BoxGeometry(7.35, 0.1, len), m.roof, -0.8, (R + E) / 2 + 0.02, -(run + over) / 2, { rx: -ang });
  add(new THREE.BoxGeometry(7.2, 0.03, len - 0.1), m.stud, -0.8, (R + E) / 2 - 0.06, -(run + over) / 2 + 0.03, { rx: -ang });
  for (let x = -3.9; x <= 2.4; x += 0.63) { add(new THREE.BoxGeometry(0.06, 0.16, len - 0.2), m.beam, x, (R + E) / 2 - 0.15, -(run + over) / 2 + 0.05, { rx: -ang }); }
  add(new THREE.BoxGeometry(7.35, 0.18, 0.08), m.beam, -0.8, R - 0.1, 0.02); add(new THREE.BoxGeometry(7.42, 0.07, 0.2), m.dark, -0.8, R + 0.08, 0.0);
  // short piece of the front slope at the ridge, so the roof reads as cut
  add(new THREE.BoxGeometry(7.35, 0.1, 0.62), m.roof, -0.8, R - 0.17, 0.27, { rx: ang });
  const gable = new THREE.Shape([new THREE.Vector2(-run, 0), new THREE.Vector2(0, R - E - 0.1), new THREE.Vector2(0.55, R - E - 0.52), new THREE.Vector2(0.55, 0)].map((v) => new THREE.Vector2(-v.x, v.y)));
  const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.12, bevelEnabled: false });
  for (const x of [-4.16, 2.4]) add(gg, m.siding, x, E + 0.02, 0, { ry: Math.PI / 2 });
  slab(-4.1, 2.5, 5.76, 5.8, 0.4, F, m.stud); for (let x = -4; x < 2.5; x += 0.42) slab(x, x + 0.07, 5.62, 5.78, F - 0.02, F + 0.012, m.stud);
  for (let i = 0; i < 9; i++) soft(0.6, 0.2, 2.5, -3.62 + i * 0.68, 5.74, -0.9, m.fluff, 0.09, { cast: false });
  soft(0.62, 0.42, 0.46, 1.35, 5.8, 1.15, m.card, 0.012, { ry: 0.2 }); soft(0.5, 0.34, 0.42, 0.66, 5.8, 1.3, m.card, 0.012, { ry: -0.15 }); soft(0.4, 0.28, 0.36, 1.3, 6.22, 1.15, m.card, 0.012, { ry: 0.5 }); soft(0.85, 0.4, 0.46, -2.85, 5.8, 1.2, m.navy, 0.03, { ry: 0.1 });
  add(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 24), m.steel, 2.39, 6.55, -0.4, { rz: Math.PI / 2 });
  // ---------- garage
  slab(2.5, 5.42, 0.02, 0.14, B, F, m.concrete); slab(2.62, 5.3, 0.14, 2.62, B, B + 0.1, m.garageWall); slab(2.5, 5.42, 0.0, 2.78, B - 0.06, B, m.siding); slab(5.3, 5.38, 0.14, 2.7, B, F, m.cut); slab(5.38, 5.42, 0.0, 2.78, B, F, m.siding).receiveShadow = false; slab(2.5, 5.42, 2.62, 2.74, B, F, m.cut);
  const gl = Math.hypot(4.9, 0.55); add(new THREE.BoxGeometry(3.12, 0.09, gl), m.roof, 4.08, 3.02, -0.12, { rx: 0.112 });
  add(new THREE.ExtrudeGeometry(new THREE.Shape([[-F, 0], [-B, 0], [-B, 0.46], [-F, 0.0]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: 0.1, bevelEnabled: false }), m.siding, 5.31, 2.72, 0, { ry: Math.PI / 2 });
  for (const y of [0.55, 1.15, 1.75]) slab(2.95, 4.35, y, y + 0.04, B + 0.12, B + 0.6, m.beam); for (const x of [2.95, 4.31]) for (const z of [B + 0.14, B + 0.56]) slab(x, x + 0.04, 0.14, 2.1, z, z + 0.04, m.dark);
  for (const [w, h, x, y, k] of [[0.42, 0.3, 3.22, 0.59, m.card], [0.5, 0.34, 3.85, 0.59, m.navy], [0.38, 0.28, 3.24, 1.19, m.white], [0.34, 0.24, 3.66, 1.19, m.card], [0.26, 0.3, 4.08, 1.19, m.red], [0.55, 0.26, 3.4, 1.79, m.card], [0.36, 0.2, 4.0, 1.79, m.blanket]] as const) soft(w, h, 0.36, x, y, B + 0.36, k, 0.02);
  rod(0.27, 1.35, 4.88, 0.2, -1.8, m.white); rod(0.03, 0.9, 4.88, 1.55, -1.8, m.copper);
  soft(0.5, 0.72, 0.52, 4.95, 0.14, -0.35, m.leaf, 0.05); soft(0.54, 0.08, 0.56, 4.95, 0.86, -0.35, m.dark, 0.03);
  soft(0.6, 0.4, 0.42, 3.1, 0.14, 0.5, m.card, 0.012, { ry: 0.25 }); soft(0.42, 0.3, 0.36, 3.12, 0.54, 0.5, m.card, 0.012, { ry: -0.1 });
  // ---------- yard
  // leaves: thousands of small cards in one mesh, lit as a soft volume
  const card = new THREE.PlaneGeometry(0.17, 0.1), up = new THREE.Vector3(0, 0, 1);
  const leaves = (blobs: [number, number, number, number, number][], per: number, size: number) => {
    const mt = new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide }), n = blobs.length * per, im = new THREE.InstancedMesh(card, mt, n), o = new THREE.Object3D(), c = new THREE.Color(), v = new THREE.Vector3(); let k = 0;
    for (const [x, y, z, w, h] of blobs) for (let i = 0; i < per; i++) {
      const a = rnd() * Math.PI * 2, q = rnd() * 2 - 1, r = 0.62 + 0.38 * Math.cbrt(rnd()), f = Math.sqrt(1 - q * q); v.set(Math.cos(a) * f, q, Math.sin(a) * f);
      o.position.set(x + v.x * w * r, y + v.y * h * r, z + v.z * w * r); v.x += (rnd() - 0.5) * 1.3; v.y += (rnd() - 0.2) * 1.2; v.z += (rnd() - 0.5) * 1.3; o.quaternion.setFromUnitVectors(up, v.normalize()); o.rotateZ(rnd() * 6); o.scale.setScalar(size * (0.7 + rnd() * 0.7)); o.updateMatrix();
      im.setMatrixAt(k, o.matrix); im.setColorAt(k++, c.setHSL(0.25 + rnd() * 0.07, 0.36 + rnd() * 0.16, 0.1 + rnd() * 0.12 + 0.04 * q));
    }
    im.castShadow = im.receiveShadow = true; scene.add(im);
  };
  const bush = (x: number, z: number, s: number) => { leaves([[x, 0.42 * s, z, 0.44 * s, 0.42 * s], [x + 0.2 * s, 0.32 * s, z + 0.28 * s, 0.32 * s, 0.3 * s]], 420, 1); };
  for (const [x, z, s] of [[-4.75, -1.4, 1.2], [-4.8, -0.2, 1.0], [-4.7, 1.0, 1.15], [5.95, -1.6, 1.15], [5.95, -0.4, 1]]) bush(x, z, s);
  const tree = (x: number, z: number, h: number) => { rod(0.12, h, x, 0, z, m.trunk, { r2: 0.07 }); const b: [number, number, number, number, number][] = [[x, h + 0.55, z, 0.95, 0.75]]; for (let i = 0; i < 6; i++) { const a = i * 1.05; b.push([x + Math.cos(a) * 0.72, h + 0.1 + (i % 3) * 0.32, z + Math.sin(a) * 0.6, 0.6, 0.48]); } leaves(b, 420, 1.5); };
  tree(-5.5, -3.3, 2.5); tree(5.9, -3.7, 3.4);
  for (let x = -6.35; x < 6.7; x += 0.22) if (x < -4.3 || x > 5.5) slab(x, x + 0.19, 0.02, 1.25, -4.5, -4.46, m.beam);

  const brand = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || 'gray';
  // ---------- the picked room: accent rule around the opening
  const mark = new THREE.MeshBasicMaterial({ color: brand('--accent'), transparent: true, opacity: 0, toneMapped: false }); const box = new THREE.Group(); scene.add(box);
  const glow = new THREE.PointLight('#ffe9b0', 0, 5.5, 1.6); scene.add(glow);
  const strip = (x1: number, y1: number, x2: number, y2: number, z: number, t = 0.05) => { const g = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(x2 - x1, y2 - y1) + t, t, t), mark); g.position.set((x1 + x2) / 2, (y1 + y2) / 2, z); g.rotation.z = Math.atan2(y2 - y1, x2 - x1); box.add(g); };
  const flat = (x1: number, x2: number, z1: number, z2: number, y: number) => { for (const [a, b, c, d] of [[x1, x2, z1, z1], [x1, x2, z2, z2], [x1, x1, z1, z2], [x2, x2, z1, z2]]) { const g = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a) + 0.05, 0.05, Math.abs(d - c) + 0.05), mark); g.position.set((a + b) / 2, y, (c + d) / 2); box.add(g); } };

  // ---------- where we treat: band round the outside, dots at the ways in
  const bandMat = new THREE.MeshBasicMaterial({ color: brand('--accent'), transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), dotMat = new THREE.MeshBasicMaterial({ color: brand('--accent'), transparent: true, opacity: 0, toneMapped: false, depthTest: false }), ringMat = new THREE.MeshBasicMaterial({ color: brand('--ink'), transparent: true, opacity: 0, toneMapped: false, depthTest: false });
  const treat = new THREE.Group(); treat.visible = false; scene.add(treat);
  const quad = (x1: number, x2: number, z1: number, z2: number) => { const g = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, z2 - z1), bandMat); g.rotation.x = -Math.PI / 2; g.position.set((x1 + x2) / 2, 0.07, (z1 + z2) / 2); treat.add(g); };
  quad(-5.05, 6.35, F, F + 0.92); quad(-5.05, -4.16, B - 1.1, F); quad(5.42, 6.35, B - 1.1, F); quad(-4.16, 5.42, B - 1.1, B - 0.2);
  for (const [x, y, z] of [[-3.95, 0.35, F], [2.5, 0.35, F], [4.0, 0.16, F + 0.05], [-0.7, 0.75, F], [-2.25, 1.2, B + 0.75], [0.62, 3.75, -1.7], [-4.1, 5.75, 1.0], [2.45, 5.75, 1.0], [2.35, 6.55, -0.4], [5.35, 2.6, F]] as const) {
    const a = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 16), ringMat), b = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 16), dotMat); a.position.set(x, y, z); b.position.set(x, y, z); a.renderOrder = 8; b.renderOrder = 9; treat.add(a, b);
  }
  return {
    select(room) {
      box.clear(); if (!room) { mark.opacity = 0; glow.intensity = 0; draw(); return; }
      const f = frames[room], z = F + 0.03;
      if (f && room !== 'attic') { const [a, b, c, d] = f; strip(a, c, b, c, z); strip(a, d, b, d, z); strip(a, c, a, d, z); strip(b, c, b, d, z); glow.position.set((a + b) / 2, (c + d) / 2 + 0.3, 1.2); }
      else if (room === 'attic') { const y1 = 5.82; strip(-4.05, y1, 2.45, y1, z); strip(-4.05, y1, -4.05, 7.1, 0.62); strip(2.45, y1, 2.45, 7.1, 0.62); strip(-4.05, 7.16, 2.45, 7.16, 0.62); glow.position.set(-0.8, 6.4, 1); }
      else { flat(-6.3, 6.6, F + 0.2, 4.1, 0.06); glow.position.set(0, 1, 4); }
      const g = room === 'yard' ? 0 : 7; tween(220, (k) => { mark.opacity = k; glow.intensity = g * k; });
    },
    treat(on) { const from = on ? 0 : 1; if (on) treat.visible = true; tween(240, (k) => { const v = on ? k : from - k; bandMat.opacity = 0.62 * v; dotMat.opacity = ringMat.opacity = v; if (!on && k === 1) treat.visible = false; }); },
  };
}
