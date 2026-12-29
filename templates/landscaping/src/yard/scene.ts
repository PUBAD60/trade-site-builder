/** The 3D yard. Everything is built from simple shapes and drawn textures, so there is no model to download. */
import type * as T from 'three';
import type { SceneKit } from '@core/client/scene';
import type { Pick } from '../../content/yard';
import { paving, ground, siding, reflection, interior, aspenBark, backdrop, rng, type Rnd } from './textures';
export interface YardApi { set(p: Pick, dusk: boolean, instant?: boolean): void; picture(width?: number): string; /** house color */ paint(hex: string): void }

export function buildYard({ THREE, scene, camera, renderer, draw, tween }: SceneKit, start: Pick, startDusk: boolean): YardApi {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const std = (color: string, roughness = 0.9, extra: T.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  const mesh = (g: T.BufferGeometry, m: T.Material, p: [number, number, number], parent: T.Object3D = scene, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w: number, h: number, d: number, m: T.Material, p: [number, number, number], parent?: T.Object3D, cast = true) => mesh(new THREE.BoxGeometry(w, h, d), m, p, parent, cast);
  renderer.shadowMap.autoUpdate = false;

  // Sky
  const sky = [false, true].map((d) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(34, 34, 30, 48, 1, true, Math.PI * 0.42, Math.PI * 1.16), new THREE.MeshBasicMaterial({ map: backdrop(THREE, d), side: THREE.BackSide, toneMapped: false, transparent: d, opacity: d ? 0 : 1 })); m.position.y = 6.3; m.renderOrder = d ? -1 : -2; scene.add(m); return m; });
  // Light
  const hemi = new THREE.HemisphereLight('#dfeaf2', '#7d7a5c', 1.7), sun = new THREE.DirectionalLight('#fff1da', 3.4);
  sun.position.set(-7, 11, 9); sun.target.position.set(0, 0, -1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 34 }); scene.add(hemi, sun, sun.target);

  // Ground and lawn
  const turf = mesh(new THREE.PlaneGeometry(60, 40), std('#ffffff', 1, { map: ground(THREE, ['#566f35', '#63803f', '#4b6429', '#6f8747'], [34, 24]) }), [0, 0, 2], scene, false); turf.rotation.x = -Math.PI / 2;
  const PW = 7.6, PD = 4, PX = -0.6, PZ = -2.95; // patio size and centre
  const inPatio = (x: number, z: number, m = 0.06) => Math.abs(x - PX) < PW / 2 + m && Math.abs(z - PZ) < PD / 2 + m;
  const beds: [number, number, number, number][] = [[-6.15, -0.6, 1.9, 8.7], [5.1, -3.55, 3.4, 2.7]]; // x, z, w, d
  const inBed = (x: number, z: number) => beds.some(([bx, bz, w, d]) => Math.abs(x - bx) < w / 2 && Math.abs(z - bz) < d / 2);
  const stones: [number, number, number][] = [[0.5, -0.35, 0.2], [0.85, 0.6, 1.1], [0.7, 1.6, 2.4], [1.25, 2.55, 0.7], [1.2, 3.6, 1.9], [1.75, 4.6, 0.3]];
  const inStone = (x: number, z: number) => stones.some(([a, b]) => Math.hypot(x - a, (z - b) * 1.3) < 0.5);
  {
    const r = rng(5), n = 36000, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.009, 0, 0, 0.009, 0, 0, 0.004, 1, 0.12, 0.009, 0, 0, -0.009, 0, 0, 0.004, 1, 0.12]), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(Array.from({ length: 18 }, (_, i) => (i % 3 === 1 ? 1 : 0))), 3)); // both faces point up, so blades light like turf
    const m = new THREE.InstancedMesh(g, std('#ffffff', 1), n), o = new THREE.Object3D(), c = new THREE.Color(); let i = 0;
    while (i < n) { const x = -5.2 + r() * 13.5, z = -5 + r() * 14.5; if (inPatio(x, z) || inBed(x, z) || inStone(x, z)) continue; o.position.set(x, 0, z); o.rotation.set((r() - 0.5) * 0.5, r() * 6.3, (r() - 0.5) * 0.5); o.scale.set(1, 0.035 + r() * 0.045, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i++, c.setHSL(0.24 + r() * 0.03, 0.34 + r() * 0.08, 0.23 + r() * 0.09)); }
    m.receiveShadow = true; scene.add(m);
  }
  const bedMat = std('#ffffff', 1, { map: ground(THREE, ['#4a382b', '#3b2c22', '#5c4737', '#6b5442'], [3, 6], 16000, 5) }), steel = std('#4d4a44', 0.6, { metalness: 0.4 });
  for (const [x, z, w, d] of beds) { box(w, 0.09, d, bedMat, [x, 0.035, z], scene, false); box(0.025, 0.13, d, steel, [x + (x < 0 ? w : -w) / 2, 0.05, z]); box(w, 0.13, 0.025, steel, [x, 0.05, z + d / 2]); }
  const stoneMat = std('#ffffff', 0.95, { map: ground(THREE, ['#ab9c89', '#b5a48e', '#a3927e', '#bcae9b'], [0.9, 0.9], 9000, 4) });
  stones.forEach(([x, z, a]) => { const r = rng(Math.round(x * 91 + z * 37)), s = new THREE.Shape(), k = 7, pt = Array.from({ length: k }, (_, i) => { const t = (i / k) * 6.283 + a, q = 0.39 + r() * 0.12; return [Math.cos(t) * q * 1.16, Math.sin(t) * q * 0.92]; }), mid = (i: number, j: number, u: number) => [pt[i % k][0] * (1 - u) + pt[j % k][0] * u, pt[i % k][1] * (1 - u) + pt[j % k][1] * u] as [number, number]; s.moveTo(...mid(0, 1, 0.3)); for (let i = 0; i < k; i++) { s.lineTo(...mid(i, i + 1, 0.7)); s.quadraticCurveTo(pt[(i + 1) % k][0], pt[(i + 1) % k][1], ...mid(i + 1, i + 2, 0.3)); } const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.014, bevelSegments: 3 }), stoneMat, [x, 0.01, z]); m.rotation.x = -Math.PI / 2; });

  // House: back wall, doors, window, eaves
  const HX = -1.5, HW = 9.2, HZ = -5; const wallTex = siding(THREE, 17); wallTex.repeat.set(4, 1);
  const wallMat = std('#ffffff', 0.85, { map: wallTex }); box(HW, 3.1, 0.3, wallMat, [HX, 1.6, HZ - 0.15]); box(HW + 0.02, 0.32, 0.34, std('#8e8b81'), [HX, 0.16, HZ - 0.14]);
  const frame = std('#23282a', 0.55), trim = std('#efeee8', 0.8), roof = std('#474b4b', 0.95), refl = reflection(THREE);
  const glass = std('#ffffff', 0.16, { map: refl, emissive: '#ffffff', emissiveMap: interior(THREE), emissiveIntensity: 0 });
  const opening = (x: number, y: number, w: number, h: number, panes: number) => { box(w + 0.16, h + 0.16, 0.06, frame, [x, y, HZ + 0.02]); const pw = w / panes; for (let i = 0; i < panes; i++) { const g = new THREE.PlaneGeometry(pw - 0.07, h - 0.04), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / panes); mesh(g, glass, [x - w / 2 + pw * (i + 0.5), y, HZ + 0.055], scene, false); } };
  opening(-0.4, 1.3, 3.9, 2.3, 3); opening(-4.55, 1.75, 1.5, 1.2, 2);
  box(HW + 1, 0.2, 0.12, trim, [HX, 3.2, HZ + 0.72]); box(HW + 1, 0.05, 0.9, trim, [HX, 3.12, HZ + 0.32]);
  const slope = box(HW + 1.1, 0.12, 4.2, roof, [HX, 4.12, HZ - 1.02]); slope.rotation.x = 0.46; for (let i = 0; i <= 22; i++) box(0.03, 0.045, 4.2, roof, [-(HW + 1.1) / 2 + 0.05 + i * 0.463, 0.08, 0], slope);
  box(0.13, 0.24, 0.13, frame, [2.05, 2.05, HZ + 0.08]); const lampMat = std('#fff3dc', 0.4, { emissive: '#ffc987', emissiveIntensity: 0 }); box(0.09, 0.15, 0.09, lampMat, [2.05, 1.98, HZ + 0.15], scene, false);

  // Fence: horizontal cedar boards
  const cedar = [std('#a67c55'), std('#9a704b'), std('#b18862')], fence = (len: number, x: number, z: number, turn: number) => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) box(len, 0.175, 0.03, cedar[(i * 7) % 3], [0, 0.18 + i * 0.2, 0], g); for (let p = -len / 2; p <= len / 2 + 0.01; p += len / Math.round(len / 2.1)) box(0.1, 1.95, 0.09, cedar[1], [p, 0.97, -0.06], g); g.position.set(x, 0, z); g.rotation.y = turn; scene.add(g); };
  fence(9.2, -7.25, -0.6, Math.PI / 2); fence(9, 7.6, -5.05, 0);

  // Plants -------------------------------------------------------------
  const obj = new THREE.Object3D(), col = new THREE.Color(), up = V(0, 1, 0);
  const leafGeo = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -0.5, 0, 0.32, 0, 0.06, 0, 0.55, 0, -0.32, 0, 0.06]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g; })();
  const bladeGeo = (() => { const p: number[] = [], ix: number[] = [], n = 5; for (let i = 0; i <= n; i++) { const t = i / n, w = 0.011 * (1 - t * 0.92), y = t * (1 - 0.18 * t), z = 0.42 * t * t; p.push(-w, y, z, w, y, z); if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 3, k, k + 3, k + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
  const leafMat = std('#ffffff', 0.75, { side: THREE.DoubleSide }), softMat = std('#ffffff', 0.9);
  /** Collects placements, then makes one instanced mesh. */
  const batch = (g: T.BufferGeometry, m: T.Material, parent: T.Object3D) => { const mats: T.Matrix4[] = [], cols: T.Color[] = []; return { put(c: T.Color) { obj.updateMatrix(); mats.push(obj.matrix.clone()); cols.push(c.clone()); }, done() { if (!mats.length) return; const i = new THREE.InstancedMesh(g, m, mats.length); mats.forEach((a, k) => { i.setMatrixAt(k, a); i.setColorAt(k, cols[k]); }); i.castShadow = i.receiveShadow = true; parent.add(i); } }; };
  type Batch = ReturnType<typeof batch>;
  const hsl = (h: number, s: number, l: number, r: Rnd, j = 0.05) => col.setHSL(h + (r() - 0.5) * 0.03, s, l + (r() - 0.5) * j * 2);
  /** Leaves over a lumpy ball: shrubs and tree crowns. */
  function foliage(b: Batch, r: Rnd, c: T.Vector3, rx: number, ry: number, n: number, size: number, h: number, s: number, l: number, inner = 0.72) {
    for (let i = 0; i < n; i++) {
      const d = V(r() - 0.5, r() - 0.5, r() - 0.5); if (d.lengthSq() < 0.001) continue; d.normalize();
      const k = inner + (1 - inner) * Math.sqrt(r()), lump = 1 + 0.1 * Math.sin(d.x * 7 + c.x * 5) * Math.cos(d.z * 6 + c.z * 3);
      obj.position.set(c.x + d.x * rx * k * lump, c.y + d.y * ry * k * lump, c.z + d.z * rx * k * lump);
      obj.lookAt(obj.position.x + d.x + (r() - 0.5) * 1.3, obj.position.y + d.y + 0.35 + (r() - 0.5) * 1.3, obj.position.z + d.z + (r() - 0.5) * 1.3); obj.rotateZ(r() * 6.3);
      obj.scale.setScalar(size * (0.7 + r() * 0.6)); b.put(hsl(h, s, l * (0.62 + 0.42 * k) * (0.86 + 0.2 * (d.y * 0.5 + 0.5)), r));
    }
  }
  function clump(b: Batch, r: Rnd, x: number, z: number, height: number, n: number, h: number, s: number, l: number, spread = 1) { for (let i = 0; i < n; i++) { const a = r() * 6.283, q = r() * 0.09; obj.position.set(x + Math.cos(a) * q, 0.07, z + Math.sin(a) * q); obj.rotation.set((r() * 0.5) * spread, -a + Math.PI / 2, 0, 'YXZ'); const k = height * (0.65 + r() * 0.45); obj.scale.set(1.15, k, k * spread); b.put(hsl(h, s, l, r, 0.06)); } }
  const spots = (r: Rnd, [bx, bz, w, d]: [number, number, number, number], gap: number, edge = 0.28) => { const out: [number, number, number][] = []; for (let k = 0; k < 900; k++) { const x = bx + (r() - 0.5) * (w - edge * 2), z = bz + (r() - 0.5) * (d - edge * 2); if (out.every((o) => Math.hypot(o[0] - x, o[1] - z) > gap)) out.push([x, z, r()]); } return out; };
  /** 0 at the lawn edge, 1 at the fence, so tall plants go to the back. */
  const depth = (x: number, z: number) => (x < 0 ? (-5.2 - x) / 1.9 : (-2.2 - z) / 2.7);
  const spike = new THREE.ConeGeometry(0.5, 1, 5), ball = new THREE.IcosahedronGeometry(0.5, 1), petal = new THREE.ConeGeometry(0.5, 0.22, 9, 1, true);
  function planting(kind: string) {
    const g = new THREE.Group(), r = rng(kind.length * 13), leaf = batch(leafGeo, leafMat, g), blade = batch(bladeGeo, leafMat, g), spikes = batch(spike, softMat, g), balls = batch(ball, softMat, g), heads = batch(petal, leafMat, g);
    const stem = (x: number, z: number, h: number, lean: number, a: number) => { obj.position.set(x, 0.07, z); obj.rotation.set(lean, a, 0, 'YXZ'); obj.scale.set(0.6, h, h * 0.25); blade.put(hsl(0.26, 0.3, 0.34, r)); const t = V(0, h * 0.82, h * 0.105).applyEuler(obj.rotation); return t.add(V(x, 0.07, z)); };
    for (const bed of beds) {
      if (kind === 'evergreen') {
        spots(r, bed, 0.86, 0.5).forEach(([x, z, k]) => { const tall = depth(x, z) > 0.55, s = tall ? 0.46 : 0.36; foliage(leaf, r, V(x, s * 0.92 + 0.05, z), s * (0.95 + k * 0.15), s * (tall ? 1.35 : 0.95), tall ? 1500 : 1000, 0.075, 0.29 + k * 0.03, 0.34, 0.27, 0.86); });
        spots(r, bed, 0.6).forEach(([x, z, k]) => { if (depth(x, z) < 0.32) clump(blade, r, x, z, 0.3, 60, 0.52, 0.16, 0.48, 1.4); });
      } else if (kind === 'native') {
        spots(r, bed, 0.52).forEach(([x, z, k]) => {
          const d = depth(x, z);
          if (d > 0.58 && k < 0.62) { clump(blade, r, x, z, 1.15, 130, 0.2, 0.3, 0.42, 0.55); for (let i = 0; i < 20; i++) { const a = r() * 6.3, t = stem(x + (r() - 0.5) * 0.2, z + (r() - 0.5) * 0.2, 1.25 + r() * 0.35, r() * 0.26, a); obj.position.copy(t); obj.rotation.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5); obj.scale.set(0.034, 0.3, 0.034); spikes.put(hsl(0.105, 0.34, 0.5, r)); } }
          else if (k > 0.45) { clump(blade, r, x, z, 0.4, 60, 0.28, 0.16, 0.45, 1.1); for (let i = 0; i < 26; i++) { const t = stem(x + (r() - 0.5) * 0.24, z + (r() - 0.5) * 0.24, 0.5 + r() * 0.28 + d * 0.3, r() * 0.42, r() * 6.3); for (let q = 0; q < 3; q++) { obj.position.set(t.x, t.y - q * 0.06, t.z); obj.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5); obj.scale.set(0.042 - q * 0.005, 0.1, 0.042 - q * 0.005); spikes.put(hsl(0.72, 0.4, 0.55, r)); } } }
          else clump(blade, r, x, z, 0.42 + d * 0.2, 120, 0.5, 0.17, 0.52, 1.35);
        });
      } else {
        spots(r, bed, 0.44).forEach(([x, z, k]) => {
          const d = depth(x, z), h = 0.38 + d * 0.62, type = Math.floor(k * 4);
          foliage(leaf, r, V(x, h * 0.36, z), 0.22, h * 0.36, 130, 0.09, 0.27, 0.36, 0.33, 0.3);
          if (type === 3) { for (let i = 0; i < 20; i++) { const t = stem(x + (r() - 0.5) * 0.26, z + (r() - 0.5) * 0.26, h + 0.1 + r() * 0.2, r() * 0.25, r() * 6.3); for (let q = 0; q < 3; q++) { obj.position.set(t.x, t.y - q * 0.07, t.z); obj.rotation.set(0, r() * 3, (r() - 0.5) * 0.3); obj.scale.set(0.055, 0.12, 0.055); spikes.put(hsl(0.74, 0.42, 0.5, r)); } } return; }
          const [hu, sa, li] = [[0.12, 0.9, 0.52], [0.93, 0.5, 0.6], [0.05, 0.82, 0.5]][type];
          for (let i = 0; i < 15; i++) { const t = stem(x + (r() - 0.5) * 0.34, z + (r() - 0.5) * 0.34, h + r() * 0.22, r() * 0.28, r() * 6.3); obj.position.copy(t); obj.rotation.set(0.35 + (r() - 0.5) * 0.7, r() * 6.3, (r() - 0.5) * 0.6); obj.scale.set(0.115, 0.16, 0.115); heads.put(hsl(hu, sa, li, r)); obj.position.y += 0.012; obj.scale.setScalar(0.042); balls.put(hsl(0.06, 0.45, 0.17, r, 0.02)); }
        });
      }
    }
    [leaf, blade, spikes, balls, heads].forEach((b) => b.done()); return g;
  }
  function limb(a: T.Vector3, b: T.Vector3, r0: number, r1: number, m: T.Material, parent: T.Object3D) { const d = b.clone().sub(a), o = mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 9), m, [0, 0, 0], parent); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(up, d.normalize()); }
  function trees(kind: string) {
    const g = new THREE.Group(), r = rng(31), leaf = batch(leafGeo, leafMat, g);
    if (kind === 'aspen') {
      const bark = std('#ffffff', 0.9, { map: aspenBark(THREE) });
      ([[4.75, -3.2, 5.1], [5.75, -4.05, 5.9], [6.35, -2.85, 4.6]] as const).forEach(([x, z, h]) => {
        let a = V(x, 0, z); for (let i = 1; i <= 5; i++) { const b = V(x + (r() - 0.5) * 0.12 * i, (h * 0.9 * i) / 5, z + (r() - 0.5) * 0.12 * i); limb(a, b, 0.085 - i * 0.012, 0.073 - i * 0.012, bark, g); a = b; }
        for (let i = 0; i < 15; i++) { const y = h * (0.42 + 0.58 * (i / 15)), w = 0.72 * Math.sin(((i + 1.6) / 17) * Math.PI) + 0.14, t = i * 2.4, e = V(x + Math.cos(t) * w * 0.75, y + 0.12, z + Math.sin(t) * w * 0.75); limb(V(x, y - 0.18, z), e, 0.016, 0.006, bark, g); foliage(leaf, r, e, 0.4, 0.33, 170, 0.1, 0.205, 0.46, 0.45, 0.2); }
      });
    } else if (kind === 'shade') {
      const bark = std('#6a5a4b'), x = 5.5, z = -3.3, crown: [number, number, number, number][] = [[0, 4.15, 0, 1.15], [1, 3.75, 0.3, 0.95], [-1, 3.8, 0.2, 1], [0.2, 3.6, 1, 0.95], [-0.2, 3.75, -0.95, 0.95], [0.55, 4.75, -0.2, 0.85], [-0.5, 4.7, 0.25, 0.85]];
      limb(V(x, 0, z), V(x + 0.05, 1.9, z), 0.17, 0.125, bark, g);
      crown.forEach(([a, y, c, s]) => { limb(V(x + 0.05, 1.8, z), V(x + a * 0.8, y - 0.2, z + c * 0.8), 0.075, 0.025, bark, g); foliage(leaf, r, V(x + a, y, z + c), s, s * 0.8, 1250, 0.15, 0.255, 0.42, 0.37, 0.45); });
    }
    leaf.done(); return g;
  }

  // Neighbours' trees behind the fence, so the yard has something to sit in
  { const g = new THREE.Group(), r = rng(8), far = batch(leafGeo, leafMat, g); ([[-9.6, 2.5, -6.5, 1.9], [-10.8, 2.3, -2.4, 1.7], [-8.6, 3.1, -9.5, 2.3], [5.2, 2.6, -9.2, 2], [8.2, 3, -8.6, 2.3], [11, 2.5, -7, 1.9]] as const).forEach(([x, y, z, s], i) => { foliage(far, r, V(x, y, z), s, s * 1.05, 3000, 0.19, 0.25 + (i % 3) * 0.015, 0.28, 0.27, 0.78); }); far.done(); scene.add(g); }

  // Patio ---------------------------------------------------------------
  const patio = new THREE.Group(); patio.position.set(PX, 0, PZ); scene.add(patio);
  const slab = mesh(new THREE.BoxGeometry(PW, 0.1, PD), [0, 1, 2, 3, 4, 5].map((i) => (i === 2 ? std('#ffffff', 0.9) : std('#8f887b'))) as any, [0, 0.03, 0], patio, false), top = (slab.material as unknown as T.MeshStandardMaterial[])[2];
  const surfaces: Record<string, ReturnType<typeof paving>> = {};
  const rim = std('#5b574f', 0.7); [[PW + 0.06, 0.03, 0, PD / 2 + 0.015], [0.03, PD + 0.06, PW / 2 + 0.015, 0], [0.03, PD + 0.06, -PW / 2 - 0.015, 0]].forEach(([w, d, x, z]) => box(w, 0.11, d, rim, [x, 0.035, z], patio, false));

  // Chairs and table, for scale
  const teak = std('#94693f', 0.75), char = std('#33383a', 0.8), potMat = std('#b8b4a8', 0.95);
  const chair = (x: number, z: number, turn: number) => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const s = box(0.6, 0.022, 0.095, teak, [0, 0.37 - i * 0.02, 0.24 - i * 0.112], g); s.rotation.x = 0.17; } for (let i = 0; i < 5; i++) { const s = box(0.1, 0.78, 0.022, teak, [-0.24 + i * 0.12, 0.66, -0.4], g); s.rotation.x = -0.34; } for (const s of [-1, 1]) { box(0.11, 0.024, 0.74, teak, [s * 0.36, 0.57, -0.06], g); box(0.035, 0.56, 0.08, teak, [s * 0.33, 0.28, 0.24], g); box(0.035, 0.5, 0.08, teak, [s * 0.33, 0.25, -0.34], g); } g.position.set(x, 0.08, z); g.rotation.y = turn; scene.add(g); };
  chair(-2.9, -2.6, 1.15); chair(-2.3, -3.85, 0.35); chair(-0.35, -3.6, -0.75);
  mesh(new THREE.CylinderGeometry(0.5, 0.46, 0.34, 40), potMat, [-1.55, 0.25, -2.55]); mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.02, 40), char, [-1.55, 0.425, -2.55]);
  const pots = new THREE.Group(), potLeaf = batch(leafGeo, leafMat, pots), pr = rng(77); ([[2.55, -4.45, 0.27], [2.05, -4.6, 0.2]] as const).forEach(([x, z, s]) => { mesh(new THREE.CylinderGeometry(s, s * 0.74, s * 1.9, 32), potMat, [x, s * 0.95 + 0.08, z], pots); foliage(potLeaf, pr, V(x, s * 2.5 + 0.08, z), s * 1.15, s * 1.1, 620, 0.075, 0.27, 0.36, 0.33, 0.6); }); potLeaf.done(); scene.add(pots);

  // Lights to buy ---------------------------------------------------------
  const lampOn = std('#fff0d6', 0.4, { emissive: '#ffcb8c', emissiveIntensity: 0 }), bronze = std('#4a4038', 0.5, { metalness: 0.5 });
  const path = new THREE.Group(), pathLights: T.PointLight[] = []; ([[-5.02, -2.2], [-5.02, 0.2], [-5.02, 2.6], [1.65, 0.95], [2.0, 3.0], [3.2, -2.35]] as const).forEach(([x, z]) => { mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 8), bronze, [x, 0.22, z], path); mesh(new THREE.ConeGeometry(0.115, 0.07, 24), bronze, [x, 0.475, z], path); mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 12), lampOn, [x, 0.42, z], path, false); const l = new THREE.PointLight('#ffb96b', 0, 3.4, 1.7); l.position.set(x, 0.4, z); path.add(l); pathLights.push(l); }); scene.add(path);
  const strings = new THREE.Group(), bulbs = batch(ball, lampOn, strings), glow: T.PointLight[] = [], ends: [T.Vector3, T.Vector3][] = [], posts = [V(-4.25, 2.85, -0.9), V(3.05, 2.85, -0.9)];
  posts.forEach((p) => box(0.09, 2.85, 0.09, char, [p.x, 1.43, p.z], strings)); ends.push([V(-4.6, 3.0, -4.3), posts[1]], [V(2.6, 3.0, -4.3), posts[0]], [posts[0], posts[1]]);
  ends.forEach(([a, b]) => { const pts = Array.from({ length: 25 }, (_, i) => { const t = i / 24; return a.clone().lerp(b, t).add(V(0, -0.42 * 4 * t * (1 - t), 0)); }); const w = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.008, 4), char, [0, 0, 0], strings, false); w.receiveShadow = false; for (let i = 1; i < 24; i += 2) { obj.position.copy(pts[i]).add(V(0, -0.07, 0)); obj.rotation.set(0, 0, 0); obj.scale.set(0.075, 0.095, 0.075); bulbs.put(col.set('#ffffff')); } }); bulbs.done();
  ([[-2.4, 2.4, -2.6], [1.1, 2.4, -2.6]] as const).forEach((p) => { const l = new THREE.PointLight('#ffb870', 0, 8, 1.6); l.position.set(...p); strings.add(l); glow.push(l); }); scene.add(strings);
  const room = new THREE.PointLight('#ffb870', 0, 6, 1.5); room.position.set(-0.4, 1.3, -4.3); scene.add(room);

  // State -----------------------------------------------------------------
  const cache: Record<string, T.Group> = {}, groupFor = (type: 'planting' | 'trees', id: string) => (cache[type + id] ??= (() => { const g = type === 'planting' ? planting(id) : trees(id); g.visible = false; scene.add(g); return g; })());
  let now: Pick = { patio: '', planting: '', trees: '', lights: [] }, night = -1;
  const lit = (k: number) => { // k: 0 day, 1 dusk
    const mix = (a: number, b: number) => a + (b - a) * k; (sky[1].material as T.MeshBasicMaterial).opacity = k; hemi.intensity = mix(1.7, 0.95); hemi.color.set('#dfeaf2').lerp(col.set('#8294c4'), k); hemi.groundColor.set('#7d7a5c').lerp(col.set('#3a3a48'), k); sun.intensity = mix(3.4, 0.75); sun.color.set('#fff1da').lerp(col.set('#9db0e6'), k);
    glass.emissiveIntensity = mix(0, 1.15); glass.color.setScalar(mix(1, 0.12)); lampMat.emissiveIntensity = lampOn.emissiveIntensity = mix(0, 3.2); room.intensity = mix(0, 7); pathLights.forEach((l) => { l.intensity = mix(0, 3.4); }); glow.forEach((l) => { l.intensity = mix(0, 9); }); renderer.toneMappingExposure = mix(1.02, 1.12);
  };
  const shadows = () => { renderer.shadowMap.needsUpdate = true; };
  function set(p: Pick, dusk: boolean, instant = false) {
    const ms = instant ? 1 : 240;
    if (p.patio !== now.patio) { const s = (surfaces[p.patio] ??= paving(THREE, p.patio, PW, PD, aniso)); top.map = s.map; top.bumpMap = s.bump; top.bumpScale = p.patio === 'gravel' ? 1.5 : 2.2; top.needsUpdate = true; if (!instant) tween(ms, (k) => { patio.position.y = 0.09 * (1 - k); }); }
    for (const type of ['planting', 'trees'] as const) if (p[type] !== now[type]) { if (now[type]) groupFor(type, now[type]).visible = false; const g = groupFor(type, p[type]); g.visible = true; if (!instant) tween(ms, (k) => { g.scale.y = 0.82 + 0.18 * k; shadows(); }); }
    path.visible = p.lights.includes('path'); strings.visible = p.lights.includes('string');
    const n = dusk ? 1 : 0; if (n !== night) { const from = night < 0 ? n : night; night = n; if (instant) lit(n); else tween(ms, (k) => lit(from + (n - from) * k)); }
    now = { ...p, lights: [...p.lights] }; shadows(); draw();
  }
  set(start, startDusk, true);
  return { set, paint(hex) { wallMat.color.set(hex); draw(); }, picture(width = 480) { renderer.render(scene, camera); const s = renderer.domElement, c = document.createElement('canvas'); c.width = width; c.height = Math.round((width * s.height) / s.width); c.getContext('2d')!.drawImage(s, 0, 0, c.width, c.height); return c.toDataURL('image/webp', 0.82); } };
}
