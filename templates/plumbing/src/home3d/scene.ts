/** The 3D house: a two-storey Phoenix home seen through its removed front wall, with the water and drain lines in the walls.
 *  Built from simple shapes and drawn textures, so there is no model to download. Copper is hot, blue is cold, gray is drain. */
import type * as T from 'three';
import type { SceneKit } from '@core/client/scene';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { view, shot, type FixtureId } from './data';
import { wood, tile, subway, stucco, concrete, roof, gravel, sky } from './textures';

export interface HomeApi {
  /** light one fixture and its pipes, or null for the whole house */ select(id: FixtureId | null): void;
  /** close-up of the picked fixture: floors x-rayed, wall opened to the studs */ zoom(on: boolean): void;
  /** turn the main valve */ shut(on: boolean): void;
  /** fixture under a point of the canvas, in CSS pixels */ hit(x: number, y: number): FixtureId | null;
  /** where each fixture sits on the canvas, in percent */ pins(): Record<string, [number, number]>;
  onFrame(fn: () => void): void;
  picture(): string;
}
type V = [number, number, number];
const ALL_USE: FixtureId[] = ['toilet', 'vanity', 'shower', 'kitchen', 'washer', 'heater', 'main'];
const HOT_USE: FixtureId[] = ['vanity', 'shower', 'kitchen', 'washer', 'heater', 'main'];
// Heights: ground floor top, its ceiling, the floor cavity, upstairs floor and ceiling.
const F1 = 0, C1 = 2.7, F2 = 3.25, C2 = 5.95, ZB = -6, XL = -6.5, XM = 2.3, XR = 6.6;
// Where pipes run: cold against the back wall, hot a little in front, drains in front of that.
const ZC = -5.88, ZH = -5.7, ZD = -5.52;
export const anchors: Record<FixtureId, V> = {
  toilet: [-3.05, F2 + 0.72, -5.35], vanity: [-4.3, F2 + 1.05, -5.5], shower: [-5.95, F2 + 1.55, -5.1], kitchen: [-4.2, 1.2, -5.45],
  washer: [-0.95, 1.05, -5.35], heater: [4.0, 1.8, -5.5], main: [5.9, 1.3, -5.8],
};

export function buildHome({ THREE, scene, camera, renderer, draw, tween }: SceneKit): HomeApi {
  renderer.shadowMap.autoUpdate = false; renderer.toneMappingExposure = 0.92;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  (scene as any).environmentIntensity = 0.38;
  const std = (color: string, roughness = 0.85, extra: T.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  const add = (o: T.Object3D, parent: T.Object3D = scene) => { parent.add(o); return o; };
  const mesh = (g: T.BufferGeometry, m: T.Material | T.Material[], p: V, parent: T.Object3D = scene, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  /** box by its two corners */
  const slab = (a: V, b: V, m: T.Material | T.Material[], parent?: T.Object3D, cast = true) => mesh(new THREE.BoxGeometry(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])), m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], parent, cast);
  const rbox = (w: number, h: number, d: number, r: number, m: T.Material, p: V, parent?: T.Object3D) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), m, p, parent);
  const cyl = (r: number, h: number, m: T.Material, p: V, parent?: T.Object3D, seg = 28) => mesh(new THREE.CylinderGeometry(r, r, h, seg), m, p, parent);

  // Materials
  const cut = std('#e8e1d5', 0.95), plaster = (c: string) => std(c, 0.92);
  const outside = std('#ffffff', 0.95, { map: stucco(THREE, '#d8c2a2', [4, 3]) });
  const wallCut = (inner: T.Material) => [cut, cut, cut, cut, inner, outside]; // +x -x +y -y +z(room side) -z(outside)
  const porcelain = new THREE.MeshPhysicalMaterial({ color: '#fbfbf8', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
  const chrome = std('#e6e9ec', 0.14, { metalness: 1 }), steel = std('#c9ccce', 0.32, { metalness: 1 }), brass = std('#b9934a', 0.35, { metalness: 1 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#dfeff2', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16, envMapIntensity: 1.6, depthWrite: false });
  const mirror = std('#cfd8dc', 0.04, { metalness: 1 }), black = std('#26292b', 0.5), rubber = std('#1f2123', 0.7);
  const quartz = std('#efeee9', 0.28), cabinet = std('#f1efe9', 0.55), cabinetLine = std('#dcd8cf', 0.7), slate = std('#50646f', 0.5), slateLine = std('#5d727d', 0.5), sage = std('#7d8f7a', 0.6);
  const woodFloor = std('#ffffff', 0.62, { map: wood(THREE, [3, 3]) }), bathFloor = std('#ffffff', 0.5, { map: tile(THREE, '#d9d6cf', '#b9b4aa', 6, 6, [3, 3]) });
  const kitchenFloor = std('#ffffff', 0.45, { map: tile(THREE, '#bba892', '#9a8a76', 4, 4, [4, 2]) }), garageFloor = std('#ffffff', 0.9, { map: concrete(THREE, [3, 2]) });
  const marble = std('#ffffff', 0.25, { map: tile(THREE, '#f1f0ee', '#d4d3cf', 2, 4, [1, 1.4], 0.03, true) }), wainscot = std('#ffffff', 0.3, { map: tile(THREE, '#e9eeee', '#c9d0d0', 8, 8, [3, 1]) });
  const backsplash = std('#ffffff', 0.25, { map: subway(THREE, [3, 1]) });

  // Sky and ground
  const back = new THREE.Mesh(new THREE.CylinderGeometry(60, 60, 34, 48, 1, true, Math.PI * 0.6, Math.PI * 0.8), new THREE.MeshBasicMaterial({ map: sky(THREE), side: THREE.BackSide, toneMapped: false }));
  back.position.set(0, 12.5, 18); scene.add(back);
  const ground = mesh(new THREE.PlaneGeometry(90, 70), std('#ffffff', 1, { map: gravel(THREE, [44, 34]) }), [0, -0.04, -6], scene, false); ground.rotation.x = -Math.PI / 2;
  const drive = mesh(new THREE.PlaneGeometry(4.6, 14), std('#ffffff', 0.9, { map: concrete(THREE, [2, 6]) }), [4.45, -0.03, 6.9], scene, false); drive.rotation.x = -Math.PI / 2;
  const walk = mesh(new THREE.PlaneGeometry(1.4, 14), std('#ffffff', 0.9, { map: concrete(THREE, [1, 6]) }), [-2.1, -0.03, 6.9], scene, false); walk.rotation.x = -Math.PI / 2;
  const shrubM = [std('#6f7d4a', 0.95), std('#82895a', 0.95), std('#5d6b40', 0.95)];
  ([[-8.4, 1.2, 0.9], [-7.6, -2.4, 0.7], [9.6, 3.2, 0.8], [-5.2, 2.2, 0.5], [0.9, 2.3, 0.45], [9.4, -3.2, 0.95], [-8.8, -5.5, 1.1]] as V[]).forEach(([x, z, s], i) => {
    for (let j = 0; j < 3; j++) { const r = s * (1 - j * 0.22), g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position, v = new THREE.Vector3();
      for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const n = 1 + 0.09 * Math.sin(v.x * 9 + j) * Math.sin(v.y * 11) * Math.sin(v.z * 7 + i); p.setXYZ(k, v.x * n, v.y * n * 0.7, v.z * n); }
      g.computeVertexNormals(); mesh(g, shrubM[(i + j) % 3], [x + (j - 1) * s * 0.55, r * 0.5, z + (j % 2) * s * 0.3]); } });

  // Light: soft sun from the front left, sky fill, and the room reflections.
  const hemi = new THREE.HemisphereLight('#dce8f2', '#8c765a', 0.75), sun = new THREE.DirectionalLight('#fff0da', 2.7);
  sun.position.set(-7, 13, 15); sun.target.position.set(0, 2.5, -3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.025; sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -7, near: 2, far: 45 }); scene.add(hemi, sun, sun.target);
  ([[-4.2, 2.2, -2.5, '#ffe3c0'], [0.2, 2.2, -2.5, '#ffe9cf'], [-4.3, 5.4, -2.5, '#fff1e0'], [0, 5.4, -2.5, '#ffe3c0'], [4.5, 2.3, -2.5, '#fff1e0']] as [number, number, number, string][]).forEach(([x, y, z, c]) => { const l = new THREE.PointLight(c, 3.5, 7, 1.6); l.position.set(x, y, z); scene.add(l); });

  // Structure: slab, walls, floors, ceilings.
  slab([XL - 0.25, -0.45, ZB - 0.25], [XR + 0.25, F1, 0.05], [outside, outside, cut, cut, std('#cfc6b8', 0.95), cut]);
  const backWall = (x0: number, x1: number, y0: number, y1: number, inner: T.Material, holes: [number, number, number, number][] = []) => {
    const xs = [x0, ...holes.flatMap((h) => [h[0], h[1]]), x1].sort((a, b) => a - b), mats = wallCut(inner);
    for (let i = 0; i < xs.length - 1; i++) { const h = holes.find((q) => q[0] === xs[i]); if (!h) slab([xs[i], y0, ZB - 0.22], [xs[i + 1], y1, ZB], mats); else { slab([h[0], y0, ZB - 0.22], [h[1], h[2], ZB], mats); slab([h[0], h[3], ZB - 0.22], [h[1], y1, ZB], mats); } }
    holes.forEach(([a, b, c, d]) => { // window: frame, sill and glass
      const fr = std('#ffffff', 0.5); slab([a, c - 0.04, ZB - 0.2], [b, c, ZB + 0.06], fr); slab([a, d, ZB - 0.2], [b, d + 0.04, ZB], fr); slab([a - 0.04, c, ZB - 0.2], [a, d, ZB], fr); slab([b, c, ZB - 0.2], [b + 0.04, d, ZB], fr); slab([(a + b) / 2 - 0.02, c, ZB - 0.14], [(a + b) / 2 + 0.02, d, ZB - 0.1], fr);
      slab([a, c, ZB - 0.13], [b, d, ZB - 0.11], glass, scene, false);
    });
  };
  // ground floor: kitchen, laundry | garage
  backWall(XL, -1.6, F1, F2, plaster('#e9dfcd'), [[-4.75, -3.65, 1.2, 2.25]]); backWall(-1.6, XM, F1, F2, plaster('#cfdde0'));
  backWall(XM, XR, F1 - 0.05, 2.95, plaster('#d2ccc0'));
  // upstairs: bathroom | bedroom
  backWall(XL, -2.4, F2, C2 + 0.05, plaster('#dfe8e5')); backWall(-2.4, XM, F2, C2 + 0.05, plaster('#d0d9c3'), [[-0.45, 0.95, F2 + 1.0, F2 + 2.2]]);
  // side walls
  slab([XL - 0.22, F1, ZB - 0.22], [XL, C2 + 0.05, 0], [plaster('#ece7de'), outside, cut, cut, cut, cut]);
  slab([XR, F1 - 0.05, ZB - 0.22], [XR + 0.22, 2.95, 0], [outside, plaster('#dcd8cf'), cut, cut, cut, cut]);
  slab([XM, 2.95, ZB - 0.22], [XM + 0.2, C2 + 0.05, 0], [outside, plaster('#dfe3d6'), cut, cut, cut, cut]); // main block wall above the garage roof
  slab([XM, F1, ZB], [XM + 0.16, C1, 0], [plaster('#dcd8cf'), plaster('#dfe6e7'), cut, cut, cut, cut]);
  slab([-1.66, F1, ZB], [-1.54, C1, -1.6], [plaster('#dfe6e7'), plaster('#efe9df'), cut, cut, cut, cut]); // kitchen | laundry, open at the front
  slab([-2.46, F2, ZB], [-2.34, C2, -1.2], [plaster('#dfe3d6'), plaster('#e8ecea'), cut, cut, cut, cut]); // bathroom | bedroom
  // baseboards along the back walls
  const trim = std('#f7f5f0', 0.5);
  ([[XL, -1.6, F1], [-1.6, XM, F1], [XL, -2.4, F2], [-2.4, XM, F2]] as V[]).forEach(([a, b, y]) => slab([a, y, ZB], [b, y + 0.09, ZB + 0.015], trim, scene, false));
  // Bathroom close-ups cut the upstairs floor (boards, subfloor, joists) at ZF, so the joists and the drains under the fixtures show in section.
  const xray: { m: T.MeshStandardMaterial }[] = [], see = <M extends T.Material>(m: M) => { const c = m.clone() as unknown as T.MeshStandardMaterial; c.transparent = true; xray.push({ m: c }); return c; };
  const ZF = -4.85, xc = see(cut), xd = cut;
  // floors
  slab([XL, F1, ZB], [-1.6, F1 + 0.01, 0], kitchenFloor, scene, false); slab([-1.6, F1, ZB], [XM, F1 + 0.01, 0], bathFloor, scene, false);
  slab([XM, F1 - 0.05, ZB], [XR, F1 - 0.04, 0], garageFloor, scene, false);
  slab([XL, F2 - 0.04, ZB], [-2.4, F2, ZF], [cut, cut, bathFloor, cut, cut, cut]); slab([-2.4, F2 - 0.04, ZB], [XM, F2, ZF], [cut, cut, woodFloor, cut, cut, cut]);
  slab([XL, F2 - 0.04, ZF], [-2.4, F2, 0], [xc, xc, see(bathFloor), xc, xc, xc]); slab([-2.4, F2 - 0.04, ZF], [XM, F2, 0], [xc, xc, see(woodFloor), xc, xc, xc]);
  slab([XL, C1, ZB], [XM, C1 + 0.03, 0], [xd, xd, xd, plaster('#f6f3ee'), xd, xd]);
  const joist = std('#c9a678', 0.8), joistF = see(joist); for (let x = XL + 0.3; x < XM; x += 0.55) { slab([x - 0.025, C1 + 0.03, ZB], [x + 0.025, F2 - 0.04, ZF], joist); slab([x - 0.025, C1 + 0.03, ZF], [x + 0.025, F2 - 0.04, 0], joistF); } // joists, drilled for the pipes
  const sub = std('#b89a72', 0.9); slab([XL, F2 - 0.06, ZB], [XM, F2 - 0.04, ZF], sub, scene, false); slab([XL, F2 - 0.06, ZF], [XM, F2 - 0.04, 0], see(sub), scene, false); // subfloor
  slab([XL, C2, ZB], [XM, C2 + 0.04, 0], [cut, cut, std('#e9dcc0', 1), plaster('#f6f3ee'), cut, cut]);
  slab([XM, 2.82, ZB], [XR, 2.85, 0], [cut, cut, cut, plaster('#efece6'), cut, cut]);
  // attic insulation
  slab([XL + 0.1, C2 + 0.04, ZB], [XM - 0.1, C2 + 0.22, -0.2], std('#e7d6b0', 1));
  // roofs: gable, ridge running front to back
  const gable = (x0: number, x1: number, eave: number, pitch: number) => {
    const half = (x1 - x0) / 2, cx = (x0 + x1) / 2, over = 0.45, rise = half * Math.tan(pitch), len = (half + over) / Math.cos(pitch), depth = -ZB + 0.6;
    const top = std('#ffffff', 0.75, { map: roof(THREE, [len * 1.4, depth * 1.2]) }), under = std('#b48f62', 0.85);
    [-1, 1].forEach((s) => { const m = mesh(new THREE.BoxGeometry(len, 0.2, depth), [cut, cut, top, under, cut, cut], [cx + (s * (half + over)) / 2, eave + (rise - over * Math.tan(pitch)) / 2 + 0.12, -depth / 2]); m.rotation.z = -s * pitch; });
    const sh = new THREE.Shape([new THREE.Vector2(x0, eave), new THREE.Vector2(x1, eave), new THREE.Vector2(cx, eave + rise)]);
    mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: false }), [outside, cut], [0, 0, ZB - 0.22]);
  };
  gable(XL - 0.22, XM + 0.2, C2 + 0.05, 0.43); gable(XM, XR + 0.22, 2.95, 0.38);

  // Opened walls: in a close-up the drywall behind the fixture fades to the studs and sheathing.
  type Area = 'bath' | 'kitchen' | 'laundry' | 'garage';
  const areaOf: Record<FixtureId, Area> = { toilet: 'bath', vanity: 'bath', shower: 'bath', kitchen: 'kitchen', washer: 'laundry', heater: 'garage', main: 'garage' };
  const openings = {} as Record<Area, { mats: T.MeshStandardMaterial[]; k: number }>;
  const opening = (area: Area, boxes: [number, number, number, number][]) => {
    const back = std('#c39b6a', 0.9, { transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), stud = std('#d8b483', 0.8, { transparent: true, opacity: 0, depthWrite: false });
    boxes.forEach(([x0, x1, y0, y1]) => {
      mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), back, [(x0 + x1) / 2, (y0 + y1) / 2, ZB + 0.004], scene, false).receiveShadow = true;
      for (let x = x0 + 0.02; x < x1; x += 0.405) slab([x, y0, ZB], [Math.min(x + 0.045, x1), y1, ZB + 0.06], stud, scene, false);
      slab([x0, y0, ZB], [x1, y0 + 0.045, ZB + 0.06], stud, scene, false); slab([x0, y1 - 0.045, ZB], [x1, y1, ZB + 0.06], stud, scene, false);
    });
    openings[area] = { mats: [back, stud], k: 0 };
  };
  opening('bath', [[XL + 0.02, -2.46, F2 + 0.02, C2 - 0.6]]);
  opening('kitchen', [[XL + 0.02, -4.8, F1 + 0.1, C1 - 0.02], [-4.8, -1.68, F1 + 0.1, 1.16]]);
  opening('laundry', [[-1.52, 0.4, F1 + 0.1, C1 - 0.02]]);
  opening('garage', [[3.5, XR - 0.02, F1 + 0.1, 2.8]]);

  // ---------- Pipes ----------
  interface Pipe { mat: T.MeshStandardMaterial; base: T.Color; kind: 'hot' | 'cold' | 'drain'; serves: Set<string>; glow: number; dim: number; parts: T.Mesh[]; r: number }
  const pipes: Pipe[] = [], cylG = new THREE.CylinderGeometry(1, 1, 1, 14), ballG = new THREE.SphereGeometry(1, 14, 10), up = new THREE.Vector3(0, 1, 0);
  const tone = { hot: ['#b8693b', '#ff8a3d', 0.3, 0.45], cold: ['#2a6fc4', '#3a9bff', 0.08, 0.5], drain: ['#9ba3a8', '#e8eef2', 0.0, 0.55] } as const;
  function run(kind: Pipe['kind'], pts: V[], serves: string[], r = kind === 'drain' ? 0.06 : 0.034) {
    const [c, , metal, rough] = tone[kind], mat = std(c, rough as number, { metalness: metal as number, emissive: tone[kind][1], emissiveIntensity: 0 });
    const pipe: Pipe = { mat, base: new THREE.Color(c), kind, serves: new Set(serves), glow: 0, dim: 0, parts: [], r }; pipes.push(pipe);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = new THREE.Vector3(...pts[i]), b = new THREE.Vector3(...pts[i + 1]), d = b.clone().sub(a), m = new THREE.Mesh(cylG, mat);
      m.scale.set(r, d.length(), r); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(up, d.normalize()); m.castShadow = true; m.userData.tube = 1; scene.add(m); pipe.parts.push(m);
    }
    pts.forEach((p) => { const f = new THREE.Mesh(ballG, mat); f.scale.setScalar(r * 1.35); f.position.set(...p); scene.add(f); pipe.parts.push(f); });
  }
  /** a long run with branches: each piece lights for the fixtures past it */
  function trunk(kind: Pipe['kind'], y: number, z: number, from: number, drops: [number, FixtureId][], extra: string[] = []) {
    const xs = [from, ...drops.map((d) => d[0])].sort((a, b) => b - a);
    for (let i = 0; i < xs.length - 1; i++) run(kind, [[xs[i], y, z], [xs[i + 1], y, z]], [...drops.filter((d) => d[0] <= xs[i + 1] + 1e-6).map((d) => d[1]), ...extra]);
  }
  // Water comes up from the street line into the garage, through the main valve.
  run('cold', [[5.9, -0.4, ZC], [5.9, 2.45, ZC]], ALL_USE);
  run('cold', [[5.9, 2.45, ZC], [3.88, 2.45, ZC]], ALL_USE);
  run('cold', [[3.88, 2.45, ZC], [3.88, 1.78, ZC], [3.88, 1.78, -5.62], [3.88, 1.6, -5.62]], HOT_USE);
  run('cold', [[3.88, 2.45, ZC], [XM, 2.45, ZC], [XM - 0.2, 2.95, ZC]], ['toilet', 'vanity', 'shower', 'kitchen', 'washer', 'main']);
  const CY = 2.95, HY = 3.08, DY = 2.82;
  trunk('cold', CY, ZC, XM - 0.2, [[-1.15, 'washer'], [-3.3, 'toilet'], [-4.45, 'vanity'], [-4.85, 'kitchen'], [-6.05, 'shower']], ['main']);
  run('cold', [[-1.15, CY, ZC], [-1.15, 1.18, ZC]], ['washer', 'main']);
  const ZW = -5.962; // inside the wall, behind the sink
  run('cold', [[-3.3, CY, ZC], [-3.3, F2 + 0.22, ZC]], ['toilet', 'main']);
  run('cold', [[-3.3, F2 + 0.25, -5.84], [-3.3, F2 + 0.36, -5.84], [-3.15, F2 + 0.43, -5.86]], ['toilet', 'main'], 0.016); // valve to the tank
  run('cold', [[-4.45, CY, ZC], [-4.45, F2 + 0.5, ZC]], ['vanity', 'main']);
  run('cold', [[-4.45, F2 + 0.53, ZC], [-4.45, F2 + 0.74, ZC], [-4.35, F2 + 0.8, -5.88]], ['vanity', 'main'], 0.016); // stop to the faucet
  run('cold', [[-4.85, CY, ZC], [-4.85, 1.05, ZC], [-4.85, 1.05, ZW], [-4.35, 1.05, ZW], [-4.35, 0.42, ZW], [-4.35, 0.42, -5.86]], ['kitchen', 'main']);
  run('cold', [[-4.35, 0.45, -5.86], [-4.35, 0.6, -5.86], [-4.25, 0.66, -5.86]], ['kitchen', 'main'], 0.016);
  run('cold', [[-6.05, CY, ZC], [-6.05, F2 + 1.05, ZC], [-5.97, F2 + 1.05, ZC]], ['shower', 'main']);
  // Hot leaves the top of the heater.
  run('hot', [[4.12, 1.6, -5.62], [4.12, 1.8, -5.62], [4.12, 1.8, ZH], [4.12, 2.62, ZH], [XM - 0.2, 2.62, ZH], [XM - 0.2, HY, ZH]], HOT_USE);
  trunk('hot', HY, ZH, XM - 0.2, [[-0.85, 'washer'], [-3.58, 'kitchen'], [-4.15, 'vanity'], [-5.85, 'shower']], ['heater', 'main']);
  run('hot', [[-0.85, HY, ZH], [-0.85, 1.18, ZH], [-0.85, 1.18, ZC]], ['washer', 'heater', 'main']);
  run('hot', [[-4.15, HY, ZH], [-4.15, F2 + 0.5, ZH]], ['vanity', 'heater', 'main']);
  run('hot', [[-4.15, F2 + 0.53, ZH], [-4.15, F2 + 0.74, ZH], [-4.25, F2 + 0.8, -5.88]], ['vanity', 'heater', 'main'], 0.016);
  run('hot', [[-3.58, HY, ZH], [-3.58, 1.1, ZH], [-3.58, 1.1, ZW], [-4.05, 1.1, ZW], [-4.05, 0.42, ZW], [-4.05, 0.42, -5.86]], ['kitchen', 'heater', 'main']);
  run('hot', [[-4.05, 0.45, -5.86], [-4.05, 0.6, -5.86], [-4.15, 0.66, -5.86]], ['kitchen', 'heater', 'main'], 0.016);
  run('hot', [[-5.85, HY, ZH], [-5.85, F2 + 1.05, ZH], [-5.93, F2 + 1.05, ZC]], ['shower', 'heater', 'main']);
  run('hot', [[-5.95, F2 + 1.05, ZC + 0.02], [-5.95, F2 + 1.95, ZC + 0.02]], ['shower', 'heater', 'main'], 0.022);
  run('hot', [[4.3, 1.45, -5.4], [4.45, 1.45, -5.4], [4.45, 0.15, -5.4]], ['heater'], 0.022); // relief valve line
  // Drains fall to the stack, the stack falls to the sewer and vents through the roof.
  const SX = -1.45;
  run('drain', [[SX, -0.4, ZD], [SX, DY, ZD]], ['toilet', 'vanity', 'shower', 'kitchen', 'washer'], 0.082);
  run('drain', [[SX, DY, ZD], [SX, 8.35, ZD]], ['toilet', 'vanity', 'shower'], 0.07);
  run('drain', [[-5.95, F2 + 0.04, -5.3], [-5.95, DY, -5.3], [-5.95, DY, ZD]], ['shower']);
  trunk('drain', DY, ZD, SX, [[-5.95, 'shower'], [-4.3, 'vanity'], [-3.05, 'toilet']]);
  run('drain', [[-4.3, F2 + 0.83, -5.66], [-4.3, F2 + 0.45, -5.66], [-4.3, F2 + 0.4, ZD], [-4.3, DY, ZD]], ['vanity'], 0.045);
  run('drain', [[-3.05, F2, -5.35], [-3.05, DY, -5.35], [-3.05, DY, ZD]], ['toilet'], 0.065);
  run('drain', [[-4.2, 0.66, -5.62], [-4.2, 0.46, -5.62], [-4.2, 0.46, -5.76], [-4.2, 0.54, -5.76], [-4.2, 0.54, -5.95], [SX, 0.42, -5.95], [SX, 0.42, ZD]], ['kitchen'], 0.042); // tailpiece, trap, arm into the wall
  run('drain', [[-0.48, 1.3, -5.92], [-0.48, 0.3, -5.92], [SX, 0.3, -5.92], [SX, 0.3, ZD]], ['washer']);
  cyl(0.11, 0.25, std('#9ba3a8', 0.5), [SX, 8.4, ZD]); // vent cap

  // ---------- Fixtures ----------
  const vanityMats = [cabinet, cabinetLine, chrome].map((m) => { const c = m.clone(); c.transparent = true; return c; }), vanityFade = vanityMats[0];
  const hitGroups: T.Object3D[] = [];
  const fixture = (id: FixtureId) => { const g = new THREE.Group(); g.userData.fixture = id; scene.add(g); hitGroups.push(g); return g; };
  // Toilet
  { const g = fixture('toilet'), x = -3.05;
    const bowl = mesh(new THREE.LatheGeometry([[0.13, 0], [0.155, 0.04], [0.15, 0.16], [0.17, 0.26], [0.205, 0.34], [0.215, 0.39], [0.2, 0.405], [0, 0.405]].map(([a, b]) => new THREE.Vector2(a, b)), 36), porcelain, [x, F2, -5.47], g); bowl.scale.z = 1.32;
    const seat = cyl(0.21, 0.03, std('#fbfbf9', 0.3), [x, F2 + 0.42, -5.47], g, 36); seat.scale.z = 1.32;
    rbox(0.44, 0.36, 0.19, 0.035, porcelain, [x, F2 + 0.6, -5.86], g); rbox(0.47, 0.04, 0.22, 0.015, porcelain, [x, F2 + 0.8, -5.86], g);
    slab([x - 0.2, F2 + 0.7, -5.76], [x - 0.12, F2 + 0.72, -5.74], chrome, g); slab([x - 0.08, F2 + 0.4, -5.8], [x + 0.08, F2 + 0.46, -5.6], porcelain, g);
    cyl(0.03, 0.06, chrome, [-3.3, F2 + 0.22, -5.84], g); }
  // Vanity with mirror
  { const g = fixture('vanity'), x = -4.3, [vb, vl, vh] = vanityMats; // these fade in the bath sink close-up so the pipes inside show
    slab([x - 0.48, F2, -5.98], [x + 0.48, F2 + 0.8, -5.42], vb, g); slab([x - 0.44, F2 + 0.1, -5.42], [x - 0.015, F2 + 0.74, -5.41], vl, g); slab([x + 0.015, F2 + 0.1, -5.42], [x + 0.44, F2 + 0.74, -5.41], vl, g);
    slab([x - 0.06, F2 + 0.44, -5.41], [x - 0.03, F2 + 0.58, -5.39], vh, g); slab([x + 0.03, F2 + 0.44, -5.41], [x + 0.06, F2 + 0.58, -5.39], vh, g);
    slab([x - 0.52, F2 + 0.8, -6], [x + 0.52, F2 + 0.84, -5.38], quartz, g); cyl(0.03, 0.05, chrome, [-4.45, F2 + 0.515, ZC], g); cyl(0.03, 0.05, chrome, [-4.15, F2 + 0.515, ZH], g); // stops
    const basin = mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.08, 36), porcelain, [x, F2 + 0.87, -5.66], g); basin.scale.z = 0.75; const inner = mesh(new THREE.CylinderGeometry(0.17, 0.16, 0.01, 36), std('#e9ebea', 0.3), [x, F2 + 0.912, -5.66], g); inner.scale.z = 0.72;
    cyl(0.018, 0.2, chrome, [x, F2 + 0.94, -5.9], g); const sp = mesh(new THREE.TorusGeometry(0.06, 0.014, 10, 18, Math.PI), chrome, [x, F2 + 1.04, -5.84], g); sp.rotation.y = Math.PI / 2;
    slab([x - 0.45, F2 + 1.05, -5.99], [x + 0.45, F2 + 1.85, -5.96], mirror, g); slab([x - 0.3, F2 + 1.92, -5.98], [x + 0.3, F2 + 1.97, -5.9], std('#fff7e6', 0.3, { emissive: '#fff3dc', emissiveIntensity: 1.4 }), g); }
  // Shower: tiled corner, tray, glass, valve and head
  { const g = fixture('shower');
    slab([XL, F2, -5.99], [-5.4, F2 + 2.15, -5.97], marble, g, false); slab([XL + 0.01, F2, ZB], [XL + 0.03, F2 + 2.15, -4.8], marble, g, false);
    slab([XL, F2, ZB], [-5.4, F2 + 0.06, -4.8], porcelain, g); cyl(0.04, 0.005, steel, [-5.95, F2 + 0.065, -5.3], g);
    slab([XL, F2 + 0.06, -4.82], [-5.42, F2 + 2.0, -4.8], glass, g, false); slab([-5.42, F2 + 0.06, ZB], [-5.4, F2 + 2.0, -4.8], glass, g, false);
    slab([XL, F2 + 1.99, -4.83], [-5.4, F2 + 2.02, -4.79], black, g); slab([-5.43, F2 + 0.06, -4.83], [-5.39, F2 + 2.02, -4.79], black, g);
    const trim = cyl(0.075, 0.02, chrome, [-5.95, F2 + 1.05, -5.96], g); trim.rotation.x = Math.PI / 2; slab([-5.96, F2 + 1.04, -5.95], [-5.84, F2 + 1.07, -5.92], chrome, g);
    const arm = cyl(0.014, 0.25, chrome, [-5.95, F2 + 1.95, -5.85], g); arm.rotation.x = Math.PI / 2 - 0.3; const head = cyl(0.09, 0.025, chrome, [-5.95, F2 + 1.9, -5.72], g, 32); head.rotation.x = 0.25; }
  // bathroom wainscot on the rest of the wall
  slab([-5.4, F2, -5.99], [-2.4, F2 + 1.15, -5.97], wainscot, scene, false);
  // Kitchen: cabinets, counter, sink with the doors off so the pipes show
  { const g = fixture('kitchen'), sx = -4.2;
    const base = (a: number, b: number) => { slab([a, F1, -5.98], [b, F1 + 0.86, -5.36], slate, scene); for (let x = a; x < b - 0.2; x += (b - a) / Math.max(1, Math.round((b - a) / 0.5))) slab([x + 0.02, F1 + 0.12, -5.36], [x + (b - a) / Math.max(1, Math.round((b - a) / 0.5)) - 0.02, F1 + 0.82, -5.35], slateLine, scene); slab([a, F1, -5.36], [b, F1 + 0.09, -5.4], std('#3c3f41', 0.8), scene); };
    base(XL + 0.02, -4.66); base(-3.74, -1.67);
    slab([-4.66, F1, -5.98], [-4.62, F1 + 0.86, -5.36], slate, g); slab([-3.78, F1, -5.98], [-3.74, F1 + 0.86, -5.36], slate, g); slab([-4.66, F1, -5.98], [-3.74, F1 + 0.1, -5.36], slate, g);
    slab([XL + 0.02, F1 + 0.86, -6], [-1.67, F1 + 0.9, -5.33], quartz, g);
    slab([sx - 0.36, F1 + 0.66, -5.92], [sx + 0.36, F1 + 0.9, -5.44], steel, g); slab([sx - 0.33, F1 + 0.89, -5.89], [sx + 0.33, F1 + 0.905, -5.47], std('#7c8084', 0.35, { metalness: 1 }), g);
    const neck = new THREE.CatmullRomCurve3([new THREE.Vector3(sx, F1 + 0.9, -5.86), new THREE.Vector3(sx, F1 + 1.25, -5.86), new THREE.Vector3(sx, F1 + 1.38, -5.74), new THREE.Vector3(sx, F1 + 1.3, -5.62), new THREE.Vector3(sx, F1 + 1.18, -5.6)]);
    mesh(new THREE.TubeGeometry(neck, 32, 0.017, 10), chrome, [0, 0, 0], g); slab([sx + 0.06, F1 + 0.9, -5.88], [sx + 0.09, F1 + 1.02, -5.85], chrome, g);
    slab([-4.62, F1 + 0.16, -5.98], [-3.78, F1 + 0.56, -5.97], std('#d9d3c8', 0.9), g, false); // back of the open cabinet
    cyl(0.03, 0.05, chrome, [-4.35, 0.43, -5.86], g); cyl(0.03, 0.05, chrome, [-4.05, 0.43, -5.86], g); // shut-off stops
    // uppers, range, backsplash
    slab([XL + 0.02, 1.45, -5.98], [-5.3, 2.3, -5.63], cabinet); slab([-3.5, 1.45, -5.98], [-1.67, 2.3, -5.63], cabinet);
    slab([XL + 0.06, 1.48, -5.63], [-5.34, 2.27, -5.62], cabinetLine); slab([-3.46, 1.48, -5.63], [-1.71, 2.27, -5.62], cabinetLine);
    slab([XL, 0.9, -5.995], [-1.67, 1.45, -5.985], backsplash, scene, false);
    slab([-2.85, F1, -5.98], [-2.15, F1 + 0.9, -5.33], steel); slab([-2.84, F1 + 0.9, -5.97], [-2.16, F1 + 0.915, -5.34], std('#151617', 0.15)); slab([-2.8, F1 + 0.15, -5.33], [-2.2, F1 + 0.65, -5.325], std('#1b1c1d', 0.1)); }
  // kitchen island with stools
  const island = new THREE.Group(); scene.add(island); // hidden in the kitchen and laundry close-ups, it would block the sink
  slab([-5.1, F1, -3.55], [-3.3, F1 + 0.88, -2.75], slate, island); slab([-5.18, F1 + 0.88, -3.6], [-3.22, F1 + 0.92, -2.55], quartz, island);
  [-4.75, -4.2, -3.65].forEach((x) => { cyl(0.17, 0.05, std('#8a6a4a', 0.6), [x, 0.68, -2.25], island); cyl(0.02, 0.66, black, [x, 0.34, -2.25], island); cyl(0.14, 0.02, black, [x, 0.01, -2.25], island); });
  // Laundry: washer, dryer, wall box with two valves, standpipe
  { const g = fixture('washer'), wx = -0.95;
    const machine = (x: number, gg: T.Object3D) => { const white = std('#f3f3f0', 0.35); rbox(0.68, 0.86, 0.64, 0.04, white, [x, F1 + 0.43, -5.5], gg); const ring = mesh(new THREE.TorusGeometry(0.19, 0.028, 12, 36), chrome, [x, F1 + 0.42, -5.18], gg); ring.castShadow = false; const door = cyl(0.18, 0.02, std('#3d4a52', 0.08, { metalness: 0.3, transparent: true, opacity: 0.85 }), [x, F1 + 0.42, -5.18], gg, 36); door.rotation.x = Math.PI / 2; slab([x - 0.3, F1 + 0.74, -5.19], [x + 0.3, F1 + 0.82, -5.17], std('#e3e4e2', 0.4), gg); cyl(0.025, 0.02, black, [x + 0.22, F1 + 0.78, -5.17], gg).rotation.x = Math.PI / 2; };
    machine(wx, g); machine(0.0, scene);
    slab([-1.3, 1.05, -6], [-0.7, 1.35, -5.96], std('#f5f5f2', 0.6), g);
    const handle = (x: number, c: string) => { cyl(0.022, 0.08, brass, [x, 1.18, -5.92], g).rotation.x = Math.PI / 2; slab([x - 0.05, 1.16, -5.88], [x + 0.05, 1.2, -5.85], std(c, 0.5), g); };
    handle(-1.15, '#2d6fd0'); handle(-0.85, '#c8362a');
    const hose = (x: number) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x, 1.15, -5.9), new THREE.Vector3(x, 0.98, -5.96), new THREE.Vector3(x + 0.05, 0.8, -5.84)]), 12, 0.018, 8), rubber, [0, 0, 0], g); hose(-1.15); hose(-0.85);
    slab([-1.6, 1.85, -6], [0.6, 1.88, -5.7], std('#ffffff', 0.6)); rbox(0.42, 0.26, 0.3, 0.03, std('#c9b99a', 0.9), [-0.2, 2.0, -5.85]); }
  // Water heater on a pan, with its flue
  { const g = fixture('heater'), x = 4.0, z = -5.55;
    cyl(0.4, 0.06, std('#7f8a8f', 0.5), [x, F1 + 0.03, z], g, 36); const tank = cyl(0.3, 1.5, std('#ece9e2', 0.42, { metalness: 0.25 }), [x, F1 + 0.81, z], g, 40);
    const cap = mesh(new THREE.SphereGeometry(0.3, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2), std('#ece9e2', 0.42, { metalness: 0.25 }), [x, F1 + 1.56, z], g); cap.scale.y = 0.18;
    slab([x - 0.09, F1 + 0.28, z + 0.27], [x + 0.09, F1 + 0.48, z + 0.33], std('#2c2f31', 0.5), g); cyl(0.03, 0.05, std('#c8362a', 0.5), [x, F1 + 0.38, z + 0.36], g).rotation.x = Math.PI / 2;
    slab([x - 0.12, F1 + 0.7, z + 0.29], [x + 0.12, F1 + 1.05, z + 0.3], std('#f7f5ef', 0.6), g); cyl(0.02, 0.08, brass, [x - 0.15, F1 + 0.18, z + 0.27], g).rotation.x = Math.PI / 2;
    cyl(0.07, 2.3, std('#b6bbbe', 0.4, { metalness: 0.8 }), [x, F1 + 2.8, z], g); cyl(0.05, 0.12, brass, [4.3, 1.45, -5.4], g); }
  // Main shut-off: brass ball valve with a red lever, open along the pipe.
  const lever = new THREE.Group();
  { const g = fixture('main');
    const body = cyl(0.07, 0.22, brass, [5.9, 1.0, ZC], g, 24); body.castShadow = true; cyl(0.05, 0.08, brass, [5.9, 1.0, ZC + 0.07], g).rotation.x = Math.PI / 2;
    lever.position.set(5.9, 1.0, ZC + 0.12); g.add(lever); slab([-0.02, -0.03, 0], [0.02, 0.26, 0.03], std('#c8362a', 0.45), lever); const knob = cyl(0.03, 0.03, std('#c8362a', 0.45), [0, 0, 0.015], lever); knob.rotation.x = Math.PI / 2;
    const gauge = cyl(0.06, 0.03, std('#f4f2ec', 0.4), [5.9, 1.55, ZC + 0.08], g, 24); gauge.rotation.x = Math.PI / 2; cyl(0.015, 0.08, brass, [5.9, 1.55, ZC + 0.03], g).rotation.x = Math.PI / 2; }
  // Bedroom: bed, nightstands, rug
  { const bx = 0.25, linen = std('#f6f4ef', 0.9), duvet = std('#9fb0b8', 0.95), frame = std('#8a6a4a', 0.7);
    slab([bx - 0.85, F2, -5.98], [bx + 0.85, F2 + 0.32, -3.9], frame); slab([bx - 0.85, F2, -6], [bx + 0.85, F2 + 1.05, -5.9], frame);
    rbox(1.6, 0.26, 2.0, 0.08, linen, [bx, F2 + 0.45, -4.92]); rbox(1.66, 0.12, 1.4, 0.05, duvet, [bx, F2 + 0.6, -4.55]);
    rbox(0.6, 0.16, 0.38, 0.07, linen, [bx - 0.38, F2 + 0.66, -5.6]); rbox(0.6, 0.16, 0.38, 0.07, linen, [bx + 0.38, F2 + 0.66, -5.6]);
    [-0.95, 1.45].forEach((x) => { slab([x - 0.24, F2, -5.98], [x + 0.24, F2 + 0.55, -5.55], frame); cyl(0.11, 0.24, std('#efe6d6', 0.9, { emissive: '#ffe7c2', emissiveIntensity: 0.25 }), [x, F2 + 0.85, -5.78]); cyl(0.015, 0.22, black, [x, F2 + 0.66, -5.78]); });
    slab([-1.6, F2 + 0.001, -4.6], [1.5, F2 + 0.012, -1.8], std('#cfc4b2', 1), scene, false); }
  // Garage: shelves and bins
  { const s = std('#6b6f72', 0.6); [0, 0.8, 1.6].forEach((y) => slab([5.0, y + 0.3, -5.98], [5.6, y + 0.33, -5.45], s)); [5.02, 5.58].forEach((x) => slab([x - 0.02, F1, -5.97], [x + 0.02, 2.3, -5.95], s));
    rbox(0.5, 0.3, 0.42, 0.03, std('#2f4f6a', 0.7), [5.3, 0.5, -5.7]); rbox(0.5, 0.3, 0.42, 0.03, std('#c7b796', 0.9), [5.3, 1.29, -5.7]); rbox(0.45, 0.42, 0.4, 0.03, std('#8f2f25', 0.7), [3.0, 0.21, -5.4]); }

  renderer.shadowMap.needsUpdate = true;
  // ---------- State ----------
  let sel: FixtureId | null = null, shut = false, near = false, frameFn = () => {}, xk = 0;
  const FOV0 = view.fov, H0 = view.height;
  const r0 = renderer.render.bind(renderer); renderer.render = (s: T.Object3D, c: T.Camera) => { r0(s, c); frameFn(); };
  const grey = new THREE.Color('#a3a8ab'), paint = () => pipes.forEach((p) => {
    p.mat.emissiveIntensity = p.glow * (p.kind === 'drain' ? 0.4 * (1 - 0.9 * xk) : 0.6 * (1 - 0.65 * xk)); // close-ups: true colours, a gentle glow
    p.mat.color.copy(p.base).lerp(grey, p.dim * 0.82 * (1 - xk)).multiplyScalar((1 - 0.45 * p.dim * xk) * (p.kind === 'drain' ? 1 - 0.2 * xk : 1));
    const k = 1 + 0.25 * p.glow; p.parts.forEach((m) => { if (m.userData.tube) { m.scale.x = m.scale.z = p.r * k; } else m.scale.setScalar(p.r * 1.35 * k); });
  });
  function apply(instant = false) {
    const goal = pipes.map((p) => {
      const supply = p.kind !== 'drain', on = sel ? p.serves.has(sel) && !(sel === 'main' && !supply) : false;
      return { glow: on && !(shut && supply) ? 1 : 0, dim: (sel && !on) || (shut && supply) ? 1 : 0 };
    });
    const from = pipes.map((p) => ({ glow: p.glow, dim: p.dim }));
    // close-up: x-ray the floors (not for the garage), open the wall behind the fixture, dim the rest of the light a little
    const area = near && sel ? areaOf[sel] : null, x0 = xk, x1 = area ? 1 : 0, f0 = xray.map((x) => x.m.opacity);
    const f1 = xray.map(() => (area === 'bath' ? 0 : 1));
    const lens = area && sel ? shot(sel, camera.aspect) : { fov: FOV0, height: H0 }, fv0 = camera.fov, h0 = view.height;
    const vf0 = vanityFade.opacity, vf1 = near && sel === 'vanity' ? 0.16 : 1;
    island.visible = area !== 'kitchen';
    const o0 = (Object.keys(openings) as Area[]).map((a) => openings[a].k), o1 = (Object.keys(openings) as Area[]).map((a) => (a === area ? 1 : 0));
    const step = (k: number) => {
      pipes.forEach((p, i) => { p.glow = from[i].glow + (goal[i].glow - from[i].glow) * k; p.dim = from[i].dim + (goal[i].dim - from[i].dim) * k; });
      xk = x0 + (x1 - x0) * k; xray.forEach((x, i) => { const f = f0[i] + (f1[i] - f0[i]) * k; x.m.opacity = f; x.m.depthWrite = f > 0.99; x.m.visible = f > 0.01; });
      camera.fov = fv0 + (lens.fov - fv0) * k; camera.updateProjectionMatrix(); view.height = h0 + (lens.height - h0) * k;
      vanityMats.forEach((m) => { m.opacity = vf0 + (vf1 - vf0) * k; m.depthWrite = m.opacity > 0.99; });
      (Object.keys(openings) as Area[]).forEach((a, i) => { const o = openings[a]; o.k = o0[i] + (o1[i] - o0[i]) * k; o.mats.forEach((m) => { m.opacity = o.k; m.visible = o.k > 0.01; }); });
      hemi.intensity = 0.75 * (1 - 0.3 * xk); sun.intensity = 2.7 * (1 - 0.25 * xk);
      paint();
    };
    if (instant) { step(1); draw(); } else tween(420, step);
  }
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  return {
    select(id) { sel = id; apply(); },
    zoom(on) { near = on; apply(); },
    shut(on) { if (on === shut) return; shut = on; const a = lever.rotation.z, b = on ? -Math.PI / 2 : 0; tween(380, (k) => { lever.rotation.z = a + (b - a) * k; renderer.shadowMap.needsUpdate = true; }); apply(); },
    hit(x, y) {
      const c = renderer.domElement, r = c.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
      const h = ray.intersectObjects(hitGroups, true)[0]; let o: T.Object3D | null = h?.object ?? null; while (o && !o.userData.fixture) o = o.parent; return (o?.userData.fixture as FixtureId) ?? null;
    },
    pins() { const out: Record<string, [number, number]> = {}; (Object.keys(anchors) as FixtureId[]).forEach((k) => { const v = new THREE.Vector3(...anchors[k]).project(camera); out[k] = [Math.round((v.x * 50 + 50) * 10) / 10, Math.round((50 - v.y * 50) * 10) / 10]; }); return out; },
    onFrame(fn) { frameFn = fn; },
    picture() { renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); },
  };
}
