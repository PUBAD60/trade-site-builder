/** The oak, the house and the yard. Limb data comes from public/tree/oak.bin (see tree-tool/grow.mjs).
 *  Every mode is the same tree with limbs taken away. 3D material colours live here on purpose. */
import type { SceneKit } from '@core/client/scene';
import type * as T from 'three';
export type Mode = 'now' | 'deadwood' | 'thin' | 'raise' | 'reduce' | 'remove' | 'top';
export interface TreeApi { set(mode: Mode, showCuts: boolean, instant?: boolean): void }
const DEAD = 1, THIN = 2, RAISE = 4, REDUCE = 8, TOP = 16;
/** Pruning jobs always take the dead limbs as well. */
const CUTS: Record<Mode, number> = { now: 0, deadwood: DEAD, thin: DEAD | THIN, raise: DEAD | RAISE, reduce: DEAD | REDUCE, remove: 0xffff, top: TOP };
export const FRAME = { wide: { fov: 33, distance: 23.5, height: -4.0, target: [2.7, 5.9, 0] as [number, number, number], startAngle: 0.2, swing: 0.6 }, tall: { fov: 33, distance: 23.5, height: -4.4, target: [0.9, 6.3, 0] as [number, number, number], startAngle: 0.2, swing: 0.6 } };

const rng = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const canvas = (w: number, h: number, fn: (c: CanvasRenderingContext2D, w: number, h: number) => void) => { const e = document.createElement('canvas'); e.width = w; e.height = h; fn(e.getContext('2d')!, w, h); return e; };

/** A twig with lobed oak leaves, drawn once and reused on every card. */
function leafSpray(seed: number) {
  const r = rng(seed);
  return canvas(512, 512, (c) => {
    const leaf = (x: number, y: number, a: number, L: number, tone: number) => {
      c.save(); c.translate(x, y); c.rotate(a); const W = L * 0.3, p = new Path2D(); p.moveTo(0, 0);
      const lobes = 4, side = (d: number) => { for (let i = 0; i < lobes; i++) { const t0 = i / lobes, t1 = (i + 1) / lobes, w = W * Math.sin(Math.PI * Math.min(0.94, t0 * 0.75 + 0.3)); p.bezierCurveTo(d * w * 1.25, -L * (t0 + 0.02), d * w * 1.3, -L * (t1 - 0.03), d * (i === lobes - 1 ? 0 : W * 0.5), -L * t1); } };
      side(1); p.lineTo(0, 0); side(-1); p.closePath();
      const g = c.createLinearGradient(-W, 0, W, 0), l = 25 + tone * 13, h = 88 - tone * 10; g.addColorStop(0, `hsl(${h} 40% ${l - 4}%)`); g.addColorStop(0.5, `hsl(${h} 42% ${l + 3}%)`); g.addColorStop(0.51, `hsl(${h} 40% ${l - 1}%)`); g.addColorStop(1, `hsl(${h - 4} 44% ${l + 7}%)`);
      c.fillStyle = g; c.fill(p); c.strokeStyle = `hsl(${h - 10} 40% ${l + 17}% / .7)`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -L * 0.93); c.stroke(); c.restore();
    };
    c.strokeStyle = 'hsl(32 22% 27%)'; c.lineCap = 'round';
    for (const [x1, y1, w] of [[256, 90, 6], [120, 200, 4], [395, 215, 4], [150, 360, 3], [370, 375, 3]]) { c.lineWidth = w; c.beginPath(); c.moveTo(256, 505); c.quadraticCurveTo(256 + (x1 - 256) * 0.2, (y1 + 505) / 2, x1, y1); c.stroke(); }
    const at: [number, number, number][] = []; for (const [x1, y1, n] of [[256, 90, 12], [120, 200, 9], [395, 215, 9], [150, 360, 6], [370, 375, 6]]) for (let i = 0; i < n; i++) { const k = 0.35 + 0.65 * (i / (n - 1)), x = 256 + (x1 - 256) * k * k, y = 505 + (y1 - 505) * k; at.push([x, y, (r() - 0.5) * 3.6 + (x1 - 256) / 260]); }
    at.sort(() => r() - 0.5).forEach(([x, y, a]) => leaf(x, y, a, 82 + r() * 36, r()));
  });
}
const barkMap = () => { const r = rng(5); return canvas(256, 512, (c, w, h) => {
  c.fillStyle = '#7d7265'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { const x = r() * w, y = r() * h, l = 24 + r() * 90, d = r(); c.strokeStyle = d < 0.52 ? `rgba(38,31,25,${0.16 + r() * 0.35})` : `rgba(178,168,152,${0.08 + r() * 0.22})`; c.lineWidth = 1 + r() * 4; for (const o of [0, -h]) { c.beginPath(); c.moveTo(x, y + o); c.bezierCurveTo(x + (r() - 0.5) * 14, y + l * 0.3 + o, x + (r() - 0.5) * 14, y + l * 0.6 + o, x + (r() - 0.5) * 8, y + l + o); c.stroke(); } }
}); };
const grassMap = () => { const r = rng(8); return canvas(512, 512, (c, w, h) => {
  c.fillStyle = '#67803f'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 15000; i++) { const x = r() * w, y = r() * h; c.strokeStyle = `hsl(${76 + r() * 22} ${28 + r() * 20}% ${24 + r() * 26}% / .55)`; c.lineWidth = 1 + r(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 8, y - 4 - r() * 8); c.stroke(); }
}); };
const shingleMap = () => { const r = rng(3); return canvas(512, 512, (c, w, h) => { c.fillStyle = '#4a4a4b'; c.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = -1; x < 14; x++) { const l = 24 + r() * 13; c.fillStyle = `hsl(${r() < 0.4 ? 25 : 215} 4% ${l}%)`; c.fillRect(x * 38 + (y % 2) * 19 + r() * 3, y * 32, 36, 30); c.fillStyle = 'rgba(0,0,0,.38)'; c.fillRect(0, y * 32 + 29, w, 3); } }); };
const sidingMap = () => canvas(64, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { const g = c.createLinearGradient(0, i * 32, 0, i * 32 + 32); g.addColorStop(0, '#f2efe8'); g.addColorStop(0.86, '#e6e2d9'); g.addColorStop(0.9, '#a8a49b'); g.addColorStop(1, '#8f8b83'); c.fillStyle = g; c.fillRect(0, i * 32, w, 32); } });
/** Sky, haze and a soft far tree line, wrapped round the yard. */
const backdrop = () => { const r = rng(21); return canvas(2048, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fc6e6'); g.addColorStop(0.55, '#cfe3f1'); g.addColorStop(0.86, '#eef5f8'); g.addColorStop(1, '#eef3ee'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.filter = 'blur(7px)'; for (const [cx, cy, w0] of [[190, 250, 150], [640, 190, 200], [1130, 275, 130], [1560, 215, 190], [1900, 290, 110]]) for (let i = 0; i < 95; i++) { const t = r() * 2 - 1, up = (1 - t * t) * (12 + r() * 22), q = 4 + r() * 13; c.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.2})`; c.beginPath(); c.ellipse(cx + t * w0, cy - up * r(), q * 2.2, q * 0.75, 0, 0, 7); c.fill(); }
  for (const [y, hue, l, n, b, big] of [[462, 130, 72, 1500, 2.2, 13], [474, 112, 58, 1700, 1.6, 12], [488, 98, 41, 1900, 1.1, 11]] as number[][]) { c.filter = `blur(${b}px)`; c.fillStyle = `hsl(${hue} 16% ${l}%)`; c.fillRect(0, y, w, h); for (let i = 0; i < n; i++) { const x = r() * w, crown = big * (0.7 + 0.5 * Math.sin(x / 31 + hue) + 0.45 * Math.sin(x / 12.7 + l) + 0.3 * Math.sin(x / 71)), q = 1.6 + r() * 3.4; c.fillStyle = `hsl(${hue + r() * 14} ${14 + r() * 8}% ${l - 6 + r() * 13}%)`; for (const o of [0, w, -w]) { c.beginPath(); c.ellipse(x + o, y - Math.max(0, crown) * r(), q, q * 0.8, 0, 0, 7); c.fill(); } } }
}); };

export async function buildTree(k: SceneKit): Promise<TreeApi> {
  const { THREE, scene, renderer } = k, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const raw = new Int16Array(await (await fetch('/tree/oak.bin')).arrayBuffer()), N = raw.length / 6;
  const tex = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; };
  renderer.toneMappingExposure = 1.06; renderer.shadowMap.autoUpdate = false;

  // --- light
  const sun = new THREE.DirectionalLight('#fff1dc', 3.5); sun.position.set(-13, 21, 13); sun.target.position.set(2, 3, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 4, far: 58 });
  scene.add(sun, sun.target, new THREE.HemisphereLight('#d8eaf8', '#77804f', 1.75)); const fill = new THREE.DirectionalLight('#dcebfa', 0.6); fill.position.set(12, 6, 14); scene.add(fill);
  scene.fog = new THREE.Fog('#e3edf0', 26, 78);

  // --- yard
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(72, 72, 66, 64, 1, true), new THREE.MeshBasicMaterial({ map: tex(backdrop(), 3, 1), side: THREE.BackSide, fog: false, toneMapped: false })); sky.position.y = 29.9; scene.add(sky);
  const mesh = (g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; scene.add(o); return o; };
  const std = (o: T.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.92, ...o });
  const lawn = mesh(new THREE.CircleGeometry(80, 48), std({ map: tex(grassMap(), 46, 46), roughness: 1 }), 0, 0, 0, false); lawn.rotation.x = -Math.PI / 2;
  /** Light both faces of a card the same way, using the normals we give it. */
  const flat = (m: T.MeshStandardMaterial) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;'); }; return m; };
  const r = rng(77);
  { // grass blades near the viewer, so the lawn has an edge to it
    const n = 30000, pos = new Float32Array(n * 9), nor = new Float32Array(n * 9), col = new Float32Array(n * 9), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const a = r() * 6.283, d = 1.0 + Math.sqrt(r()) * 14, x = Math.cos(a) * d + 1, z = Math.sin(a) * d + 4, h = 0.035 + r() * 0.055, w = 0.009, q = r() * 3.14, dx = Math.cos(q) * w, dz = Math.sin(q) * w; pos.set([x - dx, 0, z - dz, x + dx, 0, z + dz, x + (r() - 0.5) * 0.07, h, z + (r() - 0.5) * 0.07], i * 9); c.setHSL((78 + r() * 16) / 360, 0.36, 0.27 + r() * 0.13); for (let j = 0; j < 3; j++) { nor.set([0, 1, 0], i * 9 + j * 3); col.set([c.r, c.g, c.b], i * 9 + j * 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); mesh(g, flat(std({ vertexColors: true, side: THREE.DoubleSide })), 0, 0, 0, false);
  }
  { // board fence at the back
    const wood = [std({ color: '#a89780' }), std({ color: '#9b8a74' }), std({ color: '#b2a28b' })], b = new THREE.BoxGeometry(0.17, 1.8, 0.03);
    for (let j = 0; j < 3; j++) { const im = new THREE.InstancedMesh(b, wood[j], 96), m = new THREE.Matrix4(); for (let i = 0; i < 96; i++) { m.setPosition(-45.44 + (i * 3 + j) * 0.18, 0.9 + (r() - 0.5) * 0.03, -11); im.setMatrixAt(i, m); } im.castShadow = im.receiveShadow = true; scene.add(im); }
  }

  // --- house: enough of one to judge clearance against
  const X0 = 6.1, X1 = 17, Z0 = -5.6, Z1 = 1.4, WALL = 3.0, RIDGE = 5.5, mid = (Z0 + Z1) / 2;
  const siding = std({ map: tex(sidingMap(), 1, 1.15), roughness: 0.8 }), trim = std({ color: '#fbfaf6', roughness: 0.6 }), brick = std({ color: '#8c5f4c' });
  { const sh = new THREE.Shape([new THREE.Vector2(Z0, 0.4), new THREE.Vector2(Z1, 0.4), new THREE.Vector2(Z1, WALL), new THREE.Vector2(mid, RIDGE), new THREE.Vector2(Z0, WALL)]); const g = new THREE.ExtrudeGeometry(sh, { depth: X1 - X0, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.scale(1, 1, -1); const ix = g.getIndex(); if (!ix) { const p = g.attributes.position as T.BufferAttribute; for (let i = 0; i < p.count; i += 3) { const a = V().fromBufferAttribute(p, i + 1), b = V().fromBufferAttribute(p, i + 2); p.setXYZ(i + 1, b.x, b.y, b.z); p.setXYZ(i + 2, a.x, a.y, a.z); } } g.computeVertexNormals(); const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) + p.getZ(i); uv[i * 2 + 1] = p.getY(i) / 1.3; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); mesh(g, siding, X0); }
  mesh(new THREE.BoxGeometry(X1 - X0 + 0.06, 0.5, Z1 - Z0 + 0.06), brick, (X0 + X1) / 2, 0.22, mid);
  const slope = Math.hypot(RIDGE - WALL, Z1 - mid) + 0.55, tilt = Math.atan2(RIDGE - WALL, Z1 - mid), roof = std({ map: tex(shingleMap(), 5, 2.2), roughness: 0.95 });
  for (const d of [1, -1]) { const o = mesh(new THREE.BoxGeometry(X1 - X0 + 0.9, 0.12, slope), roof); o.rotation.x = d * tilt; const c = slope / 2; o.position.set((X0 + X1) / 2, RIDGE + 0.09 - Math.sin(tilt) * c, mid + d * Math.cos(tilt) * c); const fas = mesh(new THREE.BoxGeometry(X1 - X0 + 0.92, 0.17, 0.05), trim); fas.position.set((X0 + X1) / 2, RIDGE - Math.sin(tilt) * slope + 0.05, mid + d * (Math.cos(tilt) * slope + 0.02)); const gut = mesh(new THREE.BoxGeometry(X1 - X0 + 0.94, 0.12, 0.12), trim); gut.position.set((X0 + X1) / 2, RIDGE - Math.sin(tilt) * slope + 0.1, mid + d * (Math.cos(tilt) * slope + 0.1)); const rake = mesh(new THREE.BoxGeometry(0.06, 0.2, slope), trim); rake.rotation.x = d * tilt; rake.position.set(X0 - 0.47, RIDGE - 0.03 - Math.sin(tilt) * c, mid + d * Math.cos(tilt) * c); }
  const glass = new THREE.MeshStandardMaterial({ color: '#4d6270', roughness: 0.12, metalness: 0.35, emissive: '#7e97a6', emissiveIntensity: 0.28 }), shut = std({ color: '#33404a', roughness: 0.7 });
  const win = (x: number, y: number, z: number, w: number, h: number, gable: boolean) => { const G = new THREE.Group(); const bx = (a: number, b: number, d: number, m: T.Material, px = 0, py = 0, pz = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, d), m); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; G.add(o); }; bx(w + 0.2, h + 0.2, 0.06, trim); bx(w, h, 0.08, glass); bx(w, 0.05, 0.11, trim); bx(0.035, h, 0.1, trim); bx(w + 0.32, 0.08, 0.16, trim, 0, -h / 2 - 0.12, 0.03); if (!gable) for (const s of [-1, 1]) bx(0.36, h + 0.16, 0.06, shut, s * (w / 2 + 0.31)); G.position.set(x, y, z); if (gable) G.rotation.y = -Math.PI / 2; scene.add(G); };
  win(X0 - 0.03, 1.85, mid + 1.6, 0.95, 1.4, true); win(X0 - 0.03, 1.85, mid - 1.6, 0.95, 1.4, true); win(X0 - 0.03, 3.95, mid, 0.6, 0.75, true); win(8.4, 1.85, Z1 + 0.03, 1.15, 1.4, false); win(11.2, 1.85, Z1 + 0.03, 1.15, 1.4, false);
  for (const z of [Z0, Z1]) mesh(new THREE.BoxGeometry(0.13, WALL - 0.4, 0.13), trim, X0 + 0.02, (WALL + 0.4) / 2, z);
  // --- shrubs against the wall, made of the same leaf cards
  const sprays = [leafSpray(3), leafSpray(9)].map((c) => { const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; });
  const leafMat = (i: number, tint = '#ffffff') => flat(new THREE.MeshStandardMaterial({ map: sprays[i], alphaTest: 0.42, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.72, vertexColors: true, color: tint }));
  interface Card { c: T.Vector3; q: T.Quaternion; size: number; n: T.Vector3; shade: number; hue: number; node: number }
  const q0 = new THREE.Quaternion(), CORNER = [[-0.5, -0.12, 0], [0.5, -0.12, 0], [0.5, 0.88, 0], [-0.5, 0.88, 0]];
  const cards = (list: Card[], mat: T.Material) => {
    const n = list.length, pos = new Float32Array(n * 12), nor = new Float32Array(n * 12), col = new Float32Array(n * 12), uv = new Float32Array(n * 8), idx = new Uint32Array(n * 6), c = new THREE.Color(), v = V();
    list.forEach((a, i) => { c.setHSL(a.hue, 0.5, 0.86).multiplyScalar(a.shade); for (let j = 0; j < 4; j++) { v.fromArray(CORNER[j]).multiplyScalar(a.size).applyQuaternion(a.q); pos.set([a.c.x + v.x, a.c.y + v.y, a.c.z + v.z], i * 12 + j * 3); v.normalize().multiplyScalar(0.55).add(a.n).normalize(); nor.set([v.x, v.y, v.z], i * 12 + j * 3); col.set([c.r, c.g, c.b], i * 12 + j * 3); } uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8); idx.set([0, 1, 2, 0, 2, 3].map((x) => x + i * 4), i * 6); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); const m = mesh(g, mat); m.frustumCulled = false; return m;
  };
  const turnTo = (d: T.Vector3) => q0.setFromUnitVectors(V(0, 1, 0), d).clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 6.283));
  { const list: Card[] = []; for (const [x, y, z, s] of [[7.1, 0.42, 2.1, 0.62], [9.8, 0.4, 2.1, 0.55], [12.7, 0.45, 2.1, 0.66], [5.5, 0.4, -0.4, 0.55], [5.5, 0.38, -3.7, 0.55]]) for (let i = 0; i < 420; i++) { const d = V(r() - 0.5, r() * 0.95 - 0.3, r() - 0.5).normalize(), k2 = s * (0.45 + 0.55 * Math.sqrt(r())) * (0.9 + 0.12 * Math.sin(d.x * 9 + x)); list.push({ c: V(x + d.x * k2, y + d.y * k2 * 0.85, z + d.z * k2), q: turnTo(d), size: 0.19, n: d.clone().add(V(0, 0.5, 0)).normalize(), shade: 0.55 + d.y * 0.4 + r() * 0.15, hue: 0.27, node: 0 }); } cards(list, leafMat(1, '#a9c79a')); }

  // --- the tree
  const P: T.Vector3[] = [], par: number[] = [], R: number[] = [], F: number[] = [], kids: number[][] = Array.from({ length: N }, () => []);
  for (let i = 0; i < N; i++) { P.push(V(raw[i * 6] / 1000, raw[i * 6 + 1] / 1000, raw[i * 6 + 2] / 1000)); par.push(raw[i * 6 + 3]); R.push(raw[i * 6 + 4] / 10000); F.push(raw[i * 6 + 5]); if (par[i] >= 0) kids[par[i]].push(i); }
  const heavy = kids.map((ks) => ks.slice().sort((a, b) => R[b] - R[a])[0] ?? -1);
  // smooth the small zigzags growth leaves behind
  for (let pass = 0; pass < 2; pass++) { const Q = P.map((p) => p.clone()); for (let i = 1; i < N; i++) if (heavy[i] >= 0) P[i].copy(Q[i]).multiplyScalar(0.5).addScaledVector(Q[par[i]], 0.25).addScaledVector(Q[heavy[i]], 0.25); }
  const chains: number[][] = []; for (let i = 0; i < N; i++) if (i === 0 || heavy[par[i]] !== i) { const c = i === 0 ? [] : [par[i]]; for (let j = i; j >= 0; j = heavy[j]) c.push(j); if (c.length > 1) chains.push(c); }
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], seg: { node: number; idx: number[] }[] = [];
  for (const ch of chains) {
    const thick = R[ch[Math.min(1, ch.length - 1)]], S = ch[0] === 0 ? 22 : thick > 0.09 ? 12 : thick > 0.03 ? 7 : 4; let nx = V(1, 0, 0), len = 0, prev = -1;
    ch.forEach((n, j) => {
      const a = P[ch[Math.max(0, j - 1)]], b = P[ch[Math.min(ch.length - 1, j + 1)]], d = b.clone().sub(a).normalize(); nx = nx.clone().addScaledVector(d, -nx.dot(d)); if (nx.lengthSq() < 1e-4) nx = V(0, 0, 1).addScaledVector(d, -d.z); nx.normalize(); const ny = d.clone().cross(nx);
      const rad = j === 0 && ch[0] !== 0 ? Math.min(R[n], R[ch[1]] * 1.35) : R[n]; if (j) len += P[n].distanceTo(P[ch[j - 1]]);
      const base = pos.length / 3, dead = F[ch[Math.min(1, ch.length - 1)]] & DEAD, root = ch[0] === 0 ? Math.exp(-P[n].y * 3.2) : 0;
      for (let s = 0; s <= S; s++) { const t = (s / S) * 6.2832, k2 = rad * (1 + root * 0.55 * Math.max(0, Math.sin(t * 5 + 0.7)) + (rad > 0.08 ? 0.045 * Math.sin(t * 7 + len * 1.3) : 0)), o = nx.clone().multiplyScalar(Math.cos(t)).addScaledVector(ny, Math.sin(t)); pos.push(P[n].x + o.x * k2, P[n].y + o.y * k2, P[n].z + o.z * k2); nor.push(o.x, o.y, o.z); uv.push((s / S) * Math.max(1, Math.round(rad * 9)), len / 1.7); const v = dead ? 1.28 : 0.74 + 0.26 * Math.min(1, P[n].y / 1.2) * (rad < 0.03 ? 0.82 : 1); col.push(v, dead ? v * 0.985 : v * 0.985, dead ? v * 0.95 : v * 0.95); }
      if (prev >= 0) { const idx: number[] = []; for (let s = 0; s < S; s++) idx.push(prev + s, base + s, prev + s + 1, prev + s + 1, base + s, base + s + 1); seg.push({ node: n, idx }); } prev = base;
    });
  }
  const wood = new THREE.BufferGeometry(); wood.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); wood.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); wood.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); wood.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const bark = tex(barkMap()), bump = new THREE.CanvasTexture(bark.image as HTMLCanvasElement); bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  const cutGeo = wood.clone(), keepWood = mesh(wood, std({ map: bark, bumpMap: bump, bumpScale: 2.2, vertexColors: true, roughness: 0.96 }), 0, 0, 0), TAPE = '#ff5a1f';
  const cutWood = mesh(cutGeo, std({ color: TAPE, emissive: TAPE, emissiveIntensity: 0.35, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -1 }), 0, 0, 0, false);

  // leaves sit on the young wood, thicker toward the end of each twig
  const sets: Card[][] = [[], []], mid0 = V(0.5, 6.9, 0);
  for (let i = 30; i < N; i++) { if (F[i] & DEAD || R[i] > 0.021 || P[i].y < 3) continue; const end = !kids[i].length, n = end ? 5 : R[i] < 0.0135 ? 3 : 1, d0 = P[i].clone().sub(P[par[i]]).normalize(), out = P[i].clone().sub(mid0); const depth = Math.min(1, Math.hypot(out.x / 5.6, out.y / 4.6, out.z / 5)); out.normalize();
    for (let j = 0; j < n; j++) { const d = d0.clone().multiplyScalar(0.7).add(V((r() - 0.5) * 1.9, (r() - 0.35) * 1.4, (r() - 0.5) * 1.9)).normalize(), low = Math.max(0, -out.y); sets[(i + j) % 2].push({ c: P[i].clone().add(V((r() - 0.5) * 0.16, (r() - 0.5) * 0.16, (r() - 0.5) * 0.16)), q: turnTo(d), size: 0.31 + r() * 0.2, n: out.clone().multiplyScalar(0.75).add(d.clone().multiplyScalar(0.5)).add(V(0, 0.35, 0)).normalize(), shade: (0.5 + 0.55 * depth ** 1.6) * (1 - low * 0.22) * (0.86 + r() * 0.26), hue: 0.225 + r() * 0.055, node: i }); } }
  const leaves = sets.map((l, i) => { const m = cards(l, leafMat(i)); m.geometry.userData.full = (m.geometry.attributes.position.array as Float32Array).slice(); m.geometry.userData.rgb = (m.geometry.attributes.color.array as Float32Array).slice(); return m; });
  const paint = leaves.map((m) => { const mat = new THREE.MeshBasicMaterial({ color: TAPE, alphaTest: 0.42, map: null, alphaMap: null, side: THREE.DoubleSide, alphaToCoverage: true }); mat.map = (m.material as T.MeshStandardMaterial).map; const g = m.geometry.clone(); mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\ndiffuseColor.rgb = diffuse;'); }; const o = mesh(g, mat, 0, 0, 0, false); o.receiveShadow = false; o.frustumCulled = false; return o; });

  // pale cut faces, stump, grindings
  const face = std({ map: tex(canvas(128, 128, (c) => { c.fillStyle = '#d9b98a'; c.fillRect(0, 0, 128, 128); for (let i = 6; i > 0; i--) { c.strokeStyle = 'rgba(140,98,58,.45)'; c.lineWidth = 2; c.beginPath(); c.arc(64, 64, i * 10, 0, 7); c.stroke(); } })), roughness: 0.85 });
  const ends = new THREE.Group(); scene.add(ends);
  const ground = new THREE.Group(); scene.add(ground);
  { const g = new THREE.CircleGeometry(1.45, 40), p = g.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), w = 1 + 0.09 * Math.sin(a * 3) + 0.05 * Math.sin(a * 7 + 1); p.setXY(i, p.getX(i) * w, p.getY(i) * w); } const base = new THREE.Mesh(g, std({ color: '#8d6a48', roughness: 1 })); base.rotation.x = -Math.PI / 2; base.position.y = 0.012; base.receiveShadow = true; const n = 2600, im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.075, 0.012, 0.03), std({ roughness: 1 }), n), m = new THREE.Matrix4(), e = new THREE.Euler(), c = new THREE.Color(); for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 1.52; m.makeRotationFromEuler(e.set((r() - 0.5) * 1.1, r() * 6.28, (r() - 0.5) * 1.1)); m.setPosition(Math.cos(a) * d, 0.02 + 0.13 * Math.max(0, 1 - (d / 1.35) ** 2) * (0.6 + r() * 0.4), Math.sin(a) * d); im.setMatrixAt(i, m); im.setColorAt(i, c.setHSL(0.07 + r() * 0.02, 0.4, 0.17 + r() * 0.2)); } im.castShadow = im.receiveShadow = true; ground.add(base, im); }
  const mulch = new THREE.Group(); scene.add(mulch); { const n = 1900, im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.02, 0.03), std({ roughness: 1 }), n), m = new THREE.Matrix4(), e = new THREE.Euler(), c = new THREE.Color(); for (let i = 0; i < n; i++) { const a = r() * 6.283, d = 0.35 + Math.sqrt(r()) * 1.05; m.makeRotationFromEuler(e.set((r() - 0.5) * 0.8, r() * 6.28, (r() - 0.5) * 0.8)); m.setPosition(Math.cos(a) * d, 0.02 + r() * 0.03, Math.sin(a) * d); im.setMatrixAt(i, m); im.setColorAt(i, c.setHSL(0.06, 0.25, 0.12 + r() * 0.12)); } im.receiveShadow = true; mulch.add(im); }

  // --- modes
  const gone = (i: number, m: Mode) => (m === 'remove' ? true : (F[i] & CUTS[m]) !== 0);
  let cur: Mode = 'now', job = 0;
  const index = (g: T.BufferGeometry, keep: (n: number) => boolean) => { const a: number[] = []; for (const s of seg) if (keep(s.node)) for (const x of s.idx) a.push(x); g.setIndex(new THREE.Uint32BufferAttribute(a, 1)); };
  const leafScale = (m: T.Mesh, list: Card[], f: (n: number) => number) => { const p = m.geometry.attributes.position as T.BufferAttribute, a = p.array as Float32Array, o = (m.geometry.userData.full ?? m.userData.full) as Float32Array; list.forEach((c, i) => { const s = f(c.node); for (let j = 0; j < 12; j += 3) { const at = i * 12 + j; a[at] = c.c.x + (o[at] - c.c.x) * s; a[at + 1] = c.c.y + (o[at + 1] - c.c.y) * s; a[at + 2] = c.c.z + (o[at + 2] - c.c.z) * s; } }); p.needsUpdate = true; };
  paint.forEach((o, i) => { o.userData.full = leaves[i].geometry.userData.full; });
  const redraw = () => { renderer.shadowMap.needsUpdate = true; k.draw(); };
  const settle = (mode: Mode, show: boolean) => {
    index(wood, (n) => !gone(n, mode)); index(cutGeo, (n) => show && gone(n, mode)); cutWood.visible = show;
    leaves.forEach((m, i) => leafScale(m, sets[i], (n) => (gone(n, mode) ? 0 : 1))); paint.forEach((m, i) => { m.visible = show; if (show) leafScale(m, sets[i], (n) => (gone(n, mode) ? 1 : 0)); });
    ends.clear(); if (mode !== 'now' && mode !== 'remove' && !show) for (let i = 1; i < N; i++) if (gone(i, mode) && !gone(par[i], mode) && R[i] > 0.017) { const p = P[par[i]], d = P[i].clone().sub(p).normalize(), side = heavy[par[i]] !== i, o = new THREE.Mesh(new THREE.CylinderGeometry(R[i] * 1.02, R[i] * 1.12, 0.06, 14), [std({ color: '#8b7f70' }), face, face]); o.position.copy(p).addScaledVector(d, side ? R[par[i]] + 0.02 : 0.02); o.quaternion.setFromUnitVectors(V(0, 1, 0), d); o.castShadow = true; ends.add(o); }
    ground.visible = mode === 'remove' && !show; mulch.visible = !ground.visible; redraw();
  };
  settle('now', false);
  return {
    set(mode, showCuts, instant) {
      const my = ++job, from = cur; cur = mode; if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) return settle(mode, showCuts);
      // paint the limbs that are about to come off, then let them go
      const lost = (n: number) => gone(n, mode) && !gone(n, from), back = (n: number) => !gone(n, mode) && gone(n, from);
      ends.clear(); ground.visible = false; mulch.visible = true; index(wood, (n) => !gone(n, mode)); index(cutGeo, (n) => (showCuts ? gone(n, mode) : lost(n))); cutWood.visible = true; paint.forEach((m) => { m.visible = true; });
      const step = (a: number, b: number) => { leaves.forEach((m, i) => leafScale(m, sets[i], (n) => (gone(n, mode) ? 0 : back(n) ? a : 1))); paint.forEach((m, i) => leafScale(m, sets[i], (n) => (showCuts && gone(n, mode) ? 1 : lost(n) ? b : 0))); };
      step(0, 1); redraw();
      k.tween(420, (t) => { if (my === job) { step(t, 1); renderer.shadowMap.needsUpdate = true; } });
      setTimeout(() => { if (my !== job) return; if (showCuts) return settle(mode, true); k.tween(480, (t) => { if (my !== job) return; step(1, 1 - t); if (t === 1) settle(mode, false); }); }, 780);
    },
  };
}
