/** The 3D house. Units are metres. Every shingle, tile and rib is real geometry; colours come in from site.config. */
import type * as T from 'three';
import { mountScene, type SceneKit, type SceneOptions } from '@core/client/scene';

export type Layer = 'shingles' | 'vent' | 'flashing' | 'underlayment' | 'ice' | 'decking';
export interface HouseApi {
  roof(material: string, hex: string): void;
  walls(kind: string, hex: string): void;
  mode(m: 'color' | 'layers'): void;
  pick(l: Layer | null): void;
}
interface Hooks { onPick(l: Layer): void; pins: Partial<Record<Layer, HTMLElement>>; start: { material: string; hex: string; wallKind: string; wallHex: string } }

const W = 5.4, D = 3.3, H = 2.75, OV = 0.45, P = 0.62;          // main body half width, half depth, wall height, overhang, slope
const GX = -2.35, GW = 2.05, GZ = 5.0, GP = 0.8;                 // front gable: centre, half width, front face, slope
const CUT = 6.55;                                               // the peel starts here, measured along the ridge from the left
const DIST = 18.5, HIGH = 1.0;                                    // street view: camera distance and height above the target
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

export function mountHouse(el: HTMLElement, hooks: Hooks) {
  // Seen from the street: in front of the house, eye a little above head height, about 15 degrees to one side, normal lens. Turns left and right only.
  const opts: SceneOptions = { fov: 38, distance: DIST, height: HIGH, target: [-0.7, 2.35, 0.9], startAngle: 0.26, swing: 0.6 };
  return mountScene<HouseApi>(el, opts, (kit) => build(kit, el, opts, hooks));
}

async function build({ THREE, scene, camera, renderer, draw, tween }: SceneKit, el: HTMLElement, opts: SceneOptions, hooks: Hooks): Promise<HouseApi> {
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const small = innerWidth < 760;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42; pm.dispose();
  renderer.toneMappingExposure = 1.02;
  const root = new THREE.Group(); scene.add(root);
  const sun = new THREE.DirectionalLight('#fff1dc', 3.1); sun.position.set(7.5, 11, 9); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 44 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3;
  root.add(sun, sun.target, new THREE.HemisphereLight('#dfe9f2', '#8d8878', 0.75));

  // ---------- drawn textures ----------
  const canvas = (w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')!); return c; };
  const tex = (c: HTMLCanvasElement, metresW: number, metresH: number, color = true) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / metresW, 1 / metresH); t.anisotropy = 8; if (color) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const speck = (c: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, s = 2) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${rnd() * a})`; c.fillRect(rnd() * w, rnd() * h, s, s); } };
  const granules = tex(canvas(256, 256, (c) => { c.fillStyle = '#c9c9c9'; c.fillRect(0, 0, 256, 256); speck(c, 256, 256, 9000, 0.42, 2); }), 1, 1);
  const osb = tex(canvas(1024, 512, (c) => {
    c.fillStyle = '#a87c48'; c.fillRect(0, 0, 1024, 512);
    const tones = ['#bb9058', '#966b3a', '#b08248', '#85602f', '#c7a06a'];
    for (let i = 0; i < 2600; i++) { c.save(); c.translate(rnd() * 1024, rnd() * 512); c.rotate((rnd() - 0.5) * 1.5); c.globalAlpha = 0.5; c.fillStyle = tones[Math.floor(rnd() * 5)]; c.fillRect(-18, -4, 20 + rnd() * 26, 4 + rnd() * 7); c.restore(); }
    c.fillStyle = 'rgba(50,30,10,.75)'; c.fillRect(0, 0, 1024, 3); c.fillRect(0, 0, 3, 512);
    c.fillStyle = 'rgba(40,40,40,.6)'; for (let x = 12; x < 1024; x += 168) for (let y = 18; y < 512; y += 78) c.fillRect(x, y, 4, 4);
  }), 2.44, 1.22);
  const sheet = tex(canvas(512, 512, (c) => {
    c.fillStyle = '#8f989d'; c.fillRect(0, 0, 512, 512); speck(c, 512, 512, 6000, 0.09, 3);
    c.fillStyle = 'rgba(255,255,255,.55)'; for (let y = 60; y < 512; y += 128) c.fillRect(0, y, 512, 3);
    c.fillStyle = 'rgba(30,36,40,.55)'; for (let x = 32; x < 512; x += 64) for (let y = 30; y < 512; y += 64) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(20,25,28,.55)'; c.fillRect(0, 0, 512, 7);
  }), 1.2, 1.2);
  const lap = (hex: string) => tex(canvas(128, 512, (c) => { c.fillStyle = hex; c.fillRect(0, 0, 128, 512); for (let y = 0; y < 512; y += 64) { const g = c.createLinearGradient(0, y, 0, y + 64); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(0.1, 'rgba(0,0,0,.08)'); g.addColorStop(0.2, 'rgba(255,255,255,.05)'); g.addColorStop(0.95, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); c.fillStyle = g; c.fillRect(0, y, 128, 64); } speck(c, 128, 512, 900, 0.05); }), 1.2, 1.3);
  const brick = (hex: string) => tex(canvas(1024, 1024, (c) => {
    const base = new THREE.Color(hex), hsl = { h: 0, s: 0, l: 0 }; base.getHSL(hsl); const pale = hsl.l > 0.7;
    c.fillStyle = pale ? '#cfccc4' : '#b7aa9b'; c.fillRect(0, 0, 1024, 1024);
    const bw = 1024 / 6, bh = 1024 / 16, m = 7;
    for (let r = 0; r < 16; r++) for (let i = -1; i < 7; i++) {
      const k = new THREE.Color().setHSL(hsl.h + (rnd() - 0.5) * 0.018, hsl.s * (0.8 + rnd() * 0.35), Math.min(0.96, hsl.l * (pale ? 0.965 + rnd() * 0.05 : 0.72 + rnd() * 0.5)));
      const x = ((i + (r % 2 ? 0.5 : 0)) * bw + 1024) % 1024, y = r * bh; c.fillStyle = `#${k.getHexString()}`; c.fillRect(x + m / 2, y + m / 2, bw - m, bh - m); if (x + bw > 1024) c.fillRect(x - 1024 + m / 2, y + m / 2, bw - m, bh - m);
      c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(x + m / 2, y + bh - m / 2 - 5, bw - m, 5);
    }
    speck(c, 1024, 1024, 9000, 0.1, 3);
  }), 1.38, 1.3);

  // ---------- materials ----------
  const std = (o: T.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
  const trim = std({ color: '#f1f0eb', roughness: 0.6 }), steel = std({ color: '#c3c8ca', metalness: 0.85, roughness: 0.34 }), dark = std({ color: '#26282a', roughness: 0.7 });
  const glass = std({ color: '#27333c', roughness: 0.06, metalness: 0.25, envMapIntensity: 2.4 }), stone = std({ color: '#b9b5ab' }), door = std({ color: '#2f3a3d', roughness: 0.45 });
  const wall = std({ roughness: 0.92 }), chimneyMat = std({ map: brick('#8f5343') });
  const mesh = (g: T.BufferGeometry, m: T.Material, parent: T.Object3D, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const box = (w: number, h: number, d: number, m: T.Material, parent: T.Object3D, x: number, y: number, z: number) => mesh(new THREE.BoxGeometry(w, h, d), m, parent, x, y, z);

  // ---------- walls with real window openings ----------
  type Hole = [x: number, y: number, w: number, h: number];
  const panel = (pts: [number, number][], holes: Hole[]) => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    holes.forEach(([x, y, w, h]) => { const p = new THREE.Path(); p.moveTo(x, y); p.lineTo(x, y + h); p.lineTo(x + w, y + h); p.lineTo(x + w, y); p.closePath(); s.holes.push(p); });
    const g = new THREE.Group(), body = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false }), wall); body.position.z = -0.16; body.castShadow = body.receiveShadow = true; g.add(body);
    holes.forEach(([x, y, w, h]) => {
      const cx = x + w / 2, cy = y + h / 2, f = 0.075;
      if (h > 1.9) { // front door
        box(w, h, 0.05, door, g, cx, cy, -0.1); [0.3, 0.68].forEach((k) => [-0.24, 0.24].forEach((q) => box(w * 0.34, h * 0.27, 0.03, door, g, cx + q * w, y + h * k, -0.065))); mesh(new THREE.SphereGeometry(0.035, 12, 10), steel, g, x + w - 0.1, cy - 0.05, -0.03);
      } else {
        const pane = box(w, h, 0.02, glass, g, cx, cy, -0.12); pane.castShadow = false;
        box(w, 0.05, 0.05, trim, g, cx, cy, -0.1); for (let i = 1; i < Math.round(w / 0.5); i++) box(0.03, h, 0.035, trim, g, x + (w * i) / Math.round(w / 0.5), cy, -0.1);
      }
      box(f, h + f * 2, 0.07, trim, g, x - f / 2, cy, 0.015); box(f, h + f * 2, 0.07, trim, g, x + w + f / 2, cy, 0.015); box(w, f, 0.07, trim, g, cx, y + h + f / 2, 0.015); box(w + 0.26, 0.07, 0.13, trim, g, cx, y - 0.035, 0.045);
    });
    root.add(g); return g;
  };
  const peak = H + D * P, gPeak = H + GW * GP;
  panel([[-W, 0], [W, 0], [W, H], [-W, H]], [[0.55, 0.16, 0.95, 2.1], [2.1, 0.85, 1.15, 1.35], [3.75, 0.85, 1.15, 1.35]]).position.set(0, 0, D);
  panel([[-W, 0], [W, 0], [W, H], [-W, H]], [[-3.4, 0.9, 1.4, 1.2], [1.6, 0.9, 1.4, 1.2]]).rotation.y = Math.PI; root.children.at(-1)!.position.set(0, 0, -D);
  const gable: [number, number][] = [[-D, 0], [D, 0], [D, H], [0, peak], [-D, H]];
  const right = panel(gable, [[-2.1, 0.85, 1.1, 1.35], [0.9, 0.85, 1.1, 1.35]]); right.rotation.y = Math.PI / 2; right.position.set(W, 0, 0);
  const left = panel(gable, [[-0.6, 0.85, 1.2, 1.35]]); left.rotation.y = -Math.PI / 2; left.position.set(-W, 0, 0);
  panel([[-GW, 0], [GW, 0], [GW, H], [0, gPeak], [-GW, H]], [[-1.05, 0.7, 2.1, 1.5]]).position.set(GX, 0, GZ);
  const sideR = panel([[0, 0], [GZ - D, 0], [GZ - D, H], [0, H]], []); sideR.rotation.y = Math.PI / 2; sideR.position.set(GX + GW, 0, GZ);
  const sideL = panel([[0, 0], [GZ - D, 0], [GZ - D, H], [0, H]], []); sideL.rotation.y = -Math.PI / 2; sideL.position.set(GX - GW, 0, D);
  // corner boards, base, louvre, steps, walk
  ([[W, D], [W, -D], [-W, D], [-W, -D], [GX + GW, GZ], [GX - GW, GZ]] as [number, number][]).forEach(([x, z]) => box(0.13, H, 0.13, trim, root, x, H / 2, z));
  box(W * 2 + 0.1, 0.2, D * 2 + 0.1, stone, root, 0, 0.1, 0); box(GW * 2 + 0.1, 0.2, GZ - D + 0.1, stone, root, GX, 0.1, (GZ + D) / 2);
  const louvre = new THREE.Group(); box(0.62, 0.82, 0.05, trim, louvre, 0, 0, 0); for (let i = 0; i < 6; i++) box(0.48, 0.07, 0.05, dark, louvre, 0, -0.29 + i * 0.115, 0.022); louvre.rotation.y = Math.PI / 2; louvre.position.set(W + 0.03, H + 0.95, 0); root.add(louvre);
  const louvre2 = louvre.clone(); louvre2.rotation.y = 0; louvre2.scale.setScalar(0.8); louvre2.position.set(GX, H + 0.68, GZ + 0.03); root.add(louvre2);
  box(1.7, 0.16, 1.0, stone, root, 1.02, 0.08, D + 0.5); box(1.3, 0.06, 5.4, stone, root, 1.02, 0.02, D + 3.6);

  // ---------- slopes: local x runs along the ridge, z runs down, y points out ----------
  const a = Math.atan(P), b = Math.atan(GP), up = 0.17;          // roof build-up above the wall line
  const S = (D + OV) / Math.cos(a), L = (W + OV) * 2, GS = (GW + OV) / Math.cos(b), GF = GZ + OV, GB = 0.35, GL = GF - GB;
  const slope = (ox: number, oy: number, oz: number, x: T.Vector3, y: T.Vector3, z: T.Vector3) => { const g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.makeBasis(x, y, z).setPosition(ox, oy, oz); root.add(g); return g; };
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
  const front = slope(-L / 2, peak + up, 0, v(1, 0, 0), v(0, ca, sa), v(0, -sa, ca));
  const back = slope(L / 2, peak + up, 0, v(-1, 0, 0), v(0, ca, -sa), v(0, -sa, -ca));
  const gRight = slope(GX, gPeak + up, GF, v(0, 0, -1), v(sb, cb, 0), v(cb, -sb, 0));
  const gLeft = slope(GX, gPeak + up, GB, v(0, 0, 1), v(-sb, cb, 0), v(-cb, -sb, 0));
  const slopes: [T.Group, number, number][] = [[front, L, S], [back, L, S], [gRight, GL, GS], [gLeft, GL, GS]];
  const deckMat = std({ map: osb }), under = std({ color: '#5b5f62' });
  const flat = (parent: T.Object3D, u0: number, u1: number, v0: number, v1: number, y: number, t: number, m: T.Material) => { const g = new THREE.BoxGeometry(u1 - u0, t, v1 - v0), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + (u0 + u1) / 2, -(p.getZ(i) + (v0 + v1) / 2)); return mesh(g, m, parent, (u0 + u1) / 2, y, (v0 + v1) / 2); };
  slopes.forEach(([g, l, s]) => {
    if (g === front) { flat(g, 0, CUT, 0, s, -0.03, 0.05, under); } else flat(g, 0, l, 0, s, -0.03, 0.05, under);
    // fascia, barge boards, soffit
    flat(g, 0, l, s - 0.03, s + 0.0, -0.13, 0.2, trim); flat(g, 0, 0.05, 0, s, -0.13, 0.2, trim); if (g === front || g === back) flat(g, l - 0.05, l, 0, s, -0.13, 0.2, trim);
    flat(g, 0.03, l - 0.03, 0.02, s - 0.02, -0.19, 0.03, trim);
    flat(g, 0, l, s - 0.02, s + 0.035, 0.0, 0.02, steel);
  });
  flat(gRight, 0, 0.05, 0, GS, -0.13, 0.2, trim); flat(gLeft, GL - 0.05, GL, 0, GS, -0.13, 0.2, trim);

  // gutters and downspouts
  const gutter = (x0: number, x1: number, z: number) => { const y = H - OV * P + 0.0; box(x1 - x0, 0.02, 0.12, trim, root, (x0 + x1) / 2, y - 0.03, z + 0.07); box(x1 - x0, 0.13, 0.015, trim, root, (x0 + x1) / 2, y + 0.03, z + 0.135); };
  gutter(GX + GW + OV, W + OV, D + OV); gutter(-W - OV, W + OV, -D - OV - 0.14);
  box(0.075, H - 0.35, 0.06, trim, root, W - 0.2, H / 2 - 0.12, D + 0.05); box(0.075, 0.06, 0.55, trim, root, W - 0.2, H - 0.32, D + 0.27);

  // ---------- layers under the peel ----------
  const layer = {} as Record<Layer, T.Group>; const tint: Partial<Record<Layer, T.MeshStandardMaterial[]>> = {};
  (['decking', 'ice', 'underlayment', 'flashing', 'vent', 'shingles'] as Layer[]).forEach((n) => { layer[n] = new THREE.Group(); layer[n].userData.layer = n; front.add(layer[n]); });
  const own = (n: Layer, m: T.MeshStandardMaterial) => { (tint[n] ??= []).push(m); return m; };
  const deckM = own('decking', deckMat), iceM = own('ice', std({ color: '#2c3033', roughness: 0.42, metalness: 0.05 })), underM = own('underlayment', std({ map: sheet, roughness: 0.75 })), flashM = own('flashing', steel.clone() as T.MeshStandardMaterial), ventM = own('vent', std({ color: '#17191a', roughness: 0.6 }));
  flat(layer.decking, CUT, L - 0.05, 0, S, -0.03, 0.05, deckM);
  const CH = { u: W + OV + 3.6, v: 2.0, w: 0.95, d: 0.75 };
  flat(layer.ice, 8.3, CH.u + 1.15, CH.v - 1.05, CH.v + 1.05, 0.005, 0.012, iceM);
  flat(layer.underlayment, CUT, 8.5, 0.12, S, 0.02, 0.012, underM);
  const roll = mesh(new THREE.CylinderGeometry(0.1, 0.1, S - 0.14, 20), underM, layer.underlayment, 8.57, 0.1, S / 2 + 0.05); roll.rotation.x = Math.PI / 2;
  // chimney stands plumb, so it lives in the house, its flashing lives in the slope
  const cu = CH.u - L / 2, cz = CH.v * ca, cyTop = peak + 1.0;
  const cg = new THREE.BoxGeometry(CH.w, 2.6, CH.d), cuv = cg.attributes.uv, cp = cg.attributes.position, cn = cg.attributes.normal; for (let i = 0; i < cp.count; i++) cuv.setXY(i, Math.abs(cn.getX(i)) > 0.5 ? cp.getZ(i) : cp.getX(i), cp.getY(i)); mesh(cg, chimneyMat, root, cu, cyTop - 1.3, cz); box(CH.w + 0.16, 0.1, CH.d + 0.16, stone, root, cu, cyTop + 0.03, cz); [-0.2, 0.2].forEach((q) => mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.3, 16), std({ color: '#a8694c' }), root, cu + q, cyTop + 0.2, cz));
  const hv = CH.d / 2 / ca + 0.02, vm = CH.v, n = 5;
  for (const side of [-1, 1]) for (let i = 0; i < n; i++) { const vv = vm - hv + ((i + 0.5) * hv * 2) / n, x = CH.u + side * (CH.w / 2 + 0.012); const st = box(0.016, 0.24, (hv * 2) / n + 0.07, flashM, layer.flashing, x, 0.1, vv); st.rotation.x = 0.06; box(0.17, 0.012, (hv * 2) / n + 0.05, flashM, layer.flashing, x + side * 0.08, 0.05, vv).rotation.x = 0.05; }
  box(CH.w + 0.34, 0.014, 0.24, flashM, layer.flashing, CH.u, 0.055, vm + hv + 0.13); box(CH.w + 0.04, 0.2, 0.016, flashM, layer.flashing, CH.u, 0.1, vm + hv + 0.03); box(CH.w + 0.34, 0.014, 0.3, flashM, layer.flashing, CH.u, 0.055, vm - hv - 0.12);
  // ridge vent, plumb over the peak
  const ventBar = new THREE.Group(); ventBar.position.set((CUT + L - 0.5) / 2, 0, 0); ventBar.rotation.x = -a; layer.vent.add(ventBar);
  for (const q of [-1, 1]) { const h = box(L - 0.5 - CUT, 0.075, 0.19, ventM, ventBar, 0, 0.055, q * 0.09); h.rotation.x = q * 0.42; }
  for (let i = 0; i < 50; i++) for (const q of [-1, 1]) box(0.018, 0.05, 0.02, steel, ventBar, -((L - 0.5 - CUT) / 2) + 0.05 + (i * (L - 0.6 - CUT)) / 49, 0.028, q * 0.185);

  // ---------- roof coverings ----------
  type Cover = { mats: T.MeshStandardMaterial[]; groups: T.Object3D[] };
  const covers: Record<string, Cover> = {}; const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color();
  interface Tab { i: number; u: number; v: number; w: number; y: number; row: number }
  let peel: { mesh: T.InstancedMesh; tabs: Tab[] } | null = null, caps: { mesh: T.InstancedMesh; us: number[] } | null = null;
  const EX = 0.185, tabLen = 0.25;
  const setTab = (m: T.InstancedMesh, t: Tab, k: number) => { // k 0 = laid, 1 = gone
    E.set(0.05 - k * 1.5, 0, 0); Q.setFromEuler(E); const s = Math.max(0.0001, 1 - k ** 3); M4.compose(v(t.u, t.y + k * 0.5, t.v - k * 0.25), Q, v(t.w * s, 1, s)); m.setMatrixAt(t.i, M4);
  };
  const shingleTabs = (u0: number, u1: number, s: number) => { const tabs: Tab[] = []; const rows = Math.ceil(s / EX); for (let r = 0; r < rows; r++) { let u = u0 - rnd() * 0.12; while (u < u1) { const w = 0.15 + rnd() * 0.23, a0 = Math.max(u0, u), a1 = Math.min(u1, u + w); if (a1 - a0 > 0.03) tabs.push({ i: tabs.length, u: (a0 + a1) / 2, v: Math.min(s - 0.09, (r + 0.5) * EX + 0.02), w: a1 - a0 - 0.006, y: 0.032 + (rnd() > 0.55 ? 0.011 : 0), row: r }); u += w; } } return tabs; };
  const layTabs = (parent: T.Object3D, tabs: Tab[], m: T.Material) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.018, tabLen), m, tabs.length); tabs.forEach((t) => { setTab(im, t, 0); const k = 0.74 + rnd() * 0.42; im.setColorAt(t.i, C.setRGB(k, k * (0.985 + rnd() * 0.03), k * (0.97 + rnd() * 0.05))); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; parent.add(im); return im; };
  const makeCover: Record<string, () => Cover> = {
    arch() {
      const m = own('shingles', std({ map: granules, roughness: 0.96 })), g: T.Object3D[] = [];
      slopes.forEach(([p, l, s]) => { if (p === front) { g.push(layTabs(p, shingleTabs(0, CUT, s), m)); const tabs = shingleTabs(CUT, l, s); const im = layTabs(layer.shingles, tabs, m); peel = { mesh: im, tabs }; g.push(im); } else g.push(layTabs(p, shingleTabs(0, l, s), m)); });
      const cap = (parent: T.Object3D, us: number[], tilt: number, y: number) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.02, 0.17), m, us.length * 2); us.forEach((u, i) => [-1, 1].forEach((q, j) => { E.set(q * tilt, 0, 0.05); M4.compose(v(u, y, q * 0.078), Q.setFromEuler(E), v(1, 1, 1)); im.setMatrixAt(i * 2 + j, M4); const k = 0.78 + rnd() * 0.3; im.setColorAt(i * 2 + j, C.setRGB(k, k, k)); })); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; parent.add(im); g.push(im); return im; };
      const ridge = new THREE.Group(); ridge.position.set(-L / 2, peak + up, 0); root.add(ridge); const span = (x0: number, x1: number) => Array.from({ length: Math.floor((x1 - x0) / 0.2) }, (_, i) => x0 + 0.1 + i * 0.2);
      cap(ridge, span(0, CUT), a, 0.05); const us = span(CUT, L); caps = { mesh: cap(ridge, us, a, 0.105), us };
      const gr = new THREE.Group(); gr.position.set(GX, gPeak + up, GF); gr.rotation.y = Math.PI / 2; root.add(gr); cap(gr, span(0, GL - 1.0), b, 0.05);
      return { mats: [m], groups: g };
    },
    metal() {
      const m = std({ roughness: 0.38, metalness: 0.55 }), g: T.Object3D[] = [];
      slopes.forEach(([p, l, s]) => { g.push(flat(p, 0, l, 0, s + 0.03, 0.02, 0.02, m)); const c = Math.round(l / 0.42), im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 0.055, s + 0.03), m, c + 1); for (let i = 0; i <= c; i++) im.setMatrixAt(i, M4.makeTranslation(Math.min(l - 0.012, Math.max(0.012, (i * l) / c)), 0.055, (s + 0.03) / 2)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; p.add(im); g.push(im); });
      slopes.forEach(([p, l]) => g.push(flat(p, 0, p === gRight ? l - 1 : l, -0.02, 0.17, 0.09, 0.018, m)));
      return { mats: [m], groups: g };
    },
    tile() {
      const m = std({ map: granules, roughness: 0.82 }), pan = std({ map: granules, roughness: 0.9 }), g: T.Object3D[] = [];
      const geo = new THREE.CylinderGeometry(0.118, 0.138, 0.52, 12, 1, true, -Math.PI / 2, Math.PI); geo.rotateX(Math.PI / 2); m.side = THREE.DoubleSide;
      slopes.forEach(([p, l, s]) => { g.push(flat(p, 0, l, 0, s, 0.012, 0.02, pan)); const cols = Math.floor(l / 0.32), rows = Math.ceil(s / 0.44), im = new THREE.InstancedMesh(geo, m, cols * rows); let i = 0; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) { E.set(0.05, 0, 0); M4.compose(v(((c + 0.5) * l) / cols, 0.028, Math.min(s - 0.22, (r + 0.5) * 0.44)), Q.setFromEuler(E), v(1, 1, 1)); im.setMatrixAt(i, M4); const k = 0.68 + rnd() * 0.6; im.setColorAt(i++, C.setRGB(k, k * (0.95 + rnd() * 0.08), k * (0.92 + rnd() * 0.1))); } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; p.add(im); g.push(im); });
      const rg = new THREE.CylinderGeometry(0.12, 0.14, 0.42, 14, 1, true, -Math.PI / 2, Math.PI); rg.rotateX(Math.PI / 2); rg.rotateY(Math.PI / 2);
      const run = (parent: T.Object3D, len: number) => { const c = Math.floor(len / 0.36), im = new THREE.InstancedMesh(rg, m, c); for (let i = 0; i < c; i++) { im.setMatrixAt(i, M4.makeTranslation(0.2 + i * 0.36, 0.045, 0)); const k = 0.8 + rnd() * 0.3; im.setColorAt(i, C.setRGB(k, k, k)); } im.castShadow = true; im.frustumCulled = false; parent.add(im); g.push(im); };
      const r1 = new THREE.Group(); r1.position.set(-L / 2, peak + up, 0); root.add(r1); run(r1, L); const r2 = new THREE.Group(); r2.position.set(GX, gPeak + up, GF); r2.rotation.y = Math.PI / 2; root.add(r2); run(r2, GL - 1);
      return { mats: [m, pan], groups: g };
    },
  };

  // ---------- ground and planting ----------
  const grass = canvas(1024, 1024, (c) => { c.fillStyle = '#68754a'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 26000; i++) { c.strokeStyle = ['#76854f', '#586540', '#82905a', '#647146'][i % 4]; c.globalAlpha = 0.5; const x = rnd() * 1024, y = rnd() * 1024; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - 0.5) * 5, y - 3 - rnd() * 7); c.stroke(); } c.globalAlpha = 1; });
  const gt = new THREE.CanvasTexture(grass); gt.colorSpace = THREE.SRGBColorSpace; gt.anisotropy = 8; gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(16, 16); const lawn = new THREE.Mesh(new THREE.CircleGeometry(80, 64), std({ map: gt, roughness: 1 }));
  // ---------- setting: sky, haze, two yard trees and a far tree line, so the house stands in a street rather than on a blank card ----------
  const skyC = canvas(4, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#8fb9de'); g.addColorStop(0.62, '#cfe0ec'); g.addColorStop(1, '#e8eef0'); c.fillStyle = g; c.fillRect(0, 0, 4, 256); });
  const sky = new THREE.CanvasTexture(skyC); sky.colorSpace = THREE.SRGBColorSpace; scene.background = sky; scene.fog = new THREE.Fog('#dde7ec', 45, 110);
  const bark = std({ color: '#5b4634', roughness: 0.95 }), crown = new THREE.PlaneGeometry(0.15, 0.1), perTree = small ? 1400 : 2600;
  const trees: [number, number, number, number][] = [[-10.5, -3.5, 7.2, 2.6], [12, -2, 6.4, 2.3], [15, -9, 8, 2.9]];
  const leaves = new THREE.InstancedMesh(crown, std({ side: THREE.DoubleSide, roughness: 0.8 }), trees.length * perTree); let ti = 0;
  trees.forEach(([x, z, h, r]) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, h * 0.62, 8), bark); trunk.position.set(x, h * 0.31, z); trunk.castShadow = trunk.receiveShadow = true; root.add(trunk);
    for (let i = 0; i < perTree; i++) { const th = rnd() * 6.283, ph = Math.acos(rnd() * 2 - 1), q = r * (0.55 + rnd() * 0.45); E.set(rnd() * 3, rnd() * 3, rnd() * 3); M4.compose(v(x + Math.sin(ph) * Math.cos(th) * q, h * 0.68 + Math.cos(ph) * q * 0.85, z + Math.sin(ph) * Math.sin(th) * q), Q.setFromEuler(E), v(1, 1, 1)); leaves.setMatrixAt(ti, M4); leaves.setColorAt(ti++, C.setHSL(0.24 + rnd() * 0.06, 0.32 + rnd() * 0.16, 0.07 + rnd() * 0.12)); }
  });
  leaves.castShadow = leaves.receiveShadow = true; leaves.frustumCulled = false; root.add(leaves);
  const far = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), std({ color: '#4d5f38', roughness: 1 }), 90);
  for (let i = 0; i < 90; i++) { const th = (i / 90) * 6.283 + rnd() * 0.05, d = 46 + rnd() * 10, s = 3 + rnd() * 3; M4.compose(v(Math.sin(th) * d, s * 0.7, Math.cos(th) * d), Q.identity(), v(s * 1.1, s * (0.9 + rnd() * 0.5), s * 1.1)); far.setMatrixAt(i, M4); far.setColorAt(i, C.setHSL(0.25 + rnd() * 0.05, 0.3, 0.2 + rnd() * 0.07)); }
  root.add(far); lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; root.add(lawn);
  const bushes: [number, number, number][] = [[2.65, D + 0.62, 0.5], [3.5, D + 0.6, 0.42], [4.35, D + 0.64, 0.5], [W + 0.62, 1.4, 0.46], [W + 0.6, 0.2, 0.52], [W + 0.62, -1.2, 0.44], [GX - 1.35, GZ + 0.55, 0.42], [GX + 1.3, GZ + 0.55, 0.46], [-0.15, D + 0.72, 0.4]], per = small ? 260 : 420;
  const leaf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.105, 0.07), std({ side: THREE.DoubleSide, roughness: 0.8 }), bushes.length * per); let li = 0;
  bushes.forEach(([x, z, r]) => { for (let i = 0; i < per; i++) { const th = rnd() * 6.283, ph = Math.acos(rnd() * 1.5 - 0.5), q = r * (0.72 + rnd() * 0.3); E.set(rnd() * 3, rnd() * 3, rnd() * 3); M4.compose(v(x + Math.sin(ph) * Math.cos(th) * q, 0.1 + r * 0.55 + Math.cos(ph) * q * 0.95, z + Math.sin(ph) * Math.sin(th) * q), Q.setFromEuler(E), v(1, 1, 1)); leaf.setMatrixAt(li, M4); leaf.setColorAt(li++, C.setHSL(0.25 + rnd() * 0.05, 0.34 + rnd() * 0.14, 0.055 + rnd() * 0.11)); } });
  leaf.castShadow = leaf.receiveShadow = true; leaf.frustumCulled = false; root.add(leaf);

  // ---------- state ----------
  let current = '', now = new THREE.Color(hooks.start.hex), want = now.clone(), mode: 'color' | 'layers' = 'color', open = 0, picked: Layer | null = null, wallKey = '', shown = '';
  const paintRoof = () => { const c = covers[shown]; c.mats[0].color.copy(now); if (c.mats[1]) c.mats[1].color.copy(now).multiplyScalar(0.5); under.color.copy(now).multiplyScalar(0.45); };
  const show = (id: string) => { covers[id] ??= makeCover[id](); Object.entries(covers).forEach(([k, c]) => c.groups.forEach((g) => { g.visible = k === id; })); shown = id; };
  const setPeel = (k: number) => {
    open = k; if (peel) { const stop = 7.4; peel.tabs.forEach((t) => { const from = L + 1.6 - k * (L + 2.95 - stop) - t.row * 0.012; setTab(peel!.mesh, t, t.u < stop + ((t.row % 3) - 1) * 0.09 ? 0 : Math.min(1, Math.max(0, (t.u - from) / 1.1))); }); peel.mesh.instanceMatrix.needsUpdate = true; }
    if (caps) { caps.us.forEach((u, i) => [-1, 1].forEach((q, j) => { const from = L + 1.4 - k * (L + 2.4 - 7.4), g = u < 7.4 ? 0 : Math.min(1, Math.max(0, (u - from) / 0.9)), s = Math.max(0.0001, 1 - g ** 3); E.set(q * a, 0, 0.05); M4.compose(v(u, 0.05 + 0.055 * k + g * 0.5, q * 0.078), Q.setFromEuler(E), v(s, 1, s)); caps!.mesh.setMatrixAt(i * 2 + j, M4); })); caps.mesh.instanceMatrix.needsUpdate = true; }
    ['ice', 'underlayment', 'vent'].forEach((n) => { layer[n as Layer].visible = k > 0; }); root.position.set(-3.1 * k, -1.35 * k, -0.6 * k); opts.distance = DIST - 5.2 * k; opts.height = HIGH + 4.6 * k; el.style.setProperty('--open', String(k));
  };
  const lift: Record<Layer, number> = { decking: 0, ice: 0, underlayment: 0, flashing: 0, vent: 0, shingles: 0 }; const HOT = new THREE.Color('#ff6a00');
  const pins: Record<Layer, T.Vector3> = { shingles: v(6.85, 0.05, 2.9), underlayment: v(7.95, 0.03, 3.3), ice: v(10.45, 0.02, 2.3), decking: v(10.4, 0, 4.1), flashing: v(CH.u - 0.1, 0.05, CH.v + 0.62), vent: v(10.9, 0.12, 0.02) }, at = v(0, 0, 0);
  lawn.onAfterRender = () => { if (!open) return; const w = el.clientWidth, h = el.clientHeight; for (const k in pins) { const pin = hooks.pins[k as Layer]; if (!pin) continue; at.copy(pins[k as Layer]); at.y += layer[k as Layer].position.y; front.localToWorld(at).project(camera); pin.style.transform = `translate(${((at.x + 1) / 2) * w}px,${((1 - at.y) / 2) * h}px) translate(-50%,-50%)`; } };

  const api: HouseApi = {
    roof(id, hex) {
      const swap = id !== current; current = id; want.set(hex); if (mode === 'layers' && id !== 'arch') return;
      if (swap || shown !== id) { show(id); now.copy(want); setPeel(open); paintRoof(); draw(); return; }
      const from = now.clone(), to = want.clone(); tween(320, (k) => { now.lerpColors(from, to, k); paintRoof(); });
    },
    walls(kind, hex) { const key = kind + hex; if (key === wallKey) return; wallKey = key; wall.map?.dispose(); wall.map = kind === 'brick' ? brick(hex) : lap(hex); wall.needsUpdate = true; draw(); },
    mode(m) {
      if (m === mode) return; mode = m; const from = open, to = m === 'layers' ? 1 : 0;
      if (m === 'layers' && shown !== 'arch') { show('arch'); now.set(hooks.start.hex); paintRoof(); } if (m === 'color') api.pick(null);
      tween(m === 'layers' ? 1100 : 700, (k) => { setPeel(from + (to - from) * k); if (k === 1 && m === 'color' && mode === 'color') api.roof(current, `#${want.getHexString()}`); });
    },
    pick(l) {
      picked = l; const from = { ...lift };
      tween(260, (k) => (Object.keys(lift) as Layer[]).forEach((n) => { const to = n === picked && n !== 'decking' ? (n === 'vent' || n === 'flashing' ? 0.16 : 0.24) : 0; lift[n] = from[n] + (to - from[n]) * k; layer[n].position.y = lift[n]; tint[n]?.forEach((m) => { m.emissive.copy(HOT); m.emissiveIntensity += ((n === picked ? 0.2 : 0) - m.emissiveIntensity) * k; }); }));
    },
  };
  api.walls(hooks.start.wallKind, hooks.start.wallHex); api.roof(hooks.start.material, hooks.start.hex); setPeel(0); Object.values(tint).flat().forEach((m) => { m!.emissiveIntensity = 0; });

  // tap a layer on the model (a drag turns the house instead)
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(), c = renderer.domElement; let dx = 0, dy = 0;
  c.addEventListener('pointerdown', (e) => { dx = e.clientX; dy = e.clientY; });
  c.addEventListener('click', (e) => {
    if (mode !== 'layers' || Math.hypot(e.clientX - dx, e.clientY - dy) > 6) return; const r = c.getBoundingClientRect(); pt.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); ray.setFromCamera(pt, camera);
    for (const hit of ray.intersectObjects(Object.values(layer), true)) { let o: T.Object3D | null = hit.object; while (o && !o.userData.layer) o = o.parent; if (o) { hooks.onPick(o.userData.layer); return; } }
  });
  return api;
}
