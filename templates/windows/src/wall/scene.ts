import type * as T from 'three';
import { mountScene } from '@core/client/scene';
import { OPENINGS, type Design, type Hex, type Sash, type Grid } from '../lib/wall';
export interface WallApi { set(d: Design, c: Hex, open: boolean): void; /** webp (or png) of the current view */ picture(width: number, png?: boolean): string; /** same view with each colorable part painted a flat key color, for the phone pictures */ mask(width: number): string; /** where the gaps between the windows fall on screen, 0..1, as [top x, bottom x] lines */ splits(): [number, number][] }
export const VIEW = { fov: 29, distance: 16.6, height: 0.35, target: [0, 2.85, 0] as [number, number, number], startAngle: -0.25, swing: 0.5 };
/** The home page wall, in real 3D (the design page keeps client/wall3d.ts). 1 unit = 100 drawing units (about 14 inches). Outside is +z. */
const U = 100, TOP = 5.56, OPEN = OPENINGS.map((o) => ({ x: (o.x + o.w / 2 - 600) / U, y: (556 - o.y - o.h / 2) / U, w: o.w / U, h: o.h / U }));

export function mount(el: HTMLElement, d0: Design, c0: Hex, open0: boolean) {
  return mountScene<WallApi>(el, VIEW, async ({ THREE, scene, camera, renderer, draw, tween }) => {
    const { RoundedBoxGeometry } = await import('three/examples/jsm/geometries/RoundedBoxGeometry.js');
    renderer.toneMappingExposure = 1.12;
    const root = new THREE.Group(); scene.add(root);
    const std = (o: T.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.6, ...o });
    const m = { siding: std({ roughness: 0.78 }), trim: std({ roughness: 0.5 }), out: std({ roughness: 0.42 }), in: std({ roughness: 0.45 }), white: std({ color: '#f5f3ee', roughness: 0.55 }), stone: std({ color: '#8f8f88', roughness: 0.95 }), plaster: std({ color: '#ece6da', roughness: 0.95 }), dark: std({ color: '#3d3a35', roughness: 1 }), cloth: std({ color: '#efe9dd', roughness: 1, side: THREE.DoubleSide }), mulch: std({ color: '#4a3527', roughness: 1 }), pot: std({ color: '#c9b9a3', roughness: 0.8 }), rug: std({ roughness: 1 }), linen: std({ color: '#d9cfbf', roughness: 1 }), steel: std({ color: '#b9bcbd', roughness: 0.3, metalness: 0.8 }), oak: std({ color: '#a87c4f', roughness: 0.6 }), cushion: std({ color: '#7f93a3', roughness: 1 }) };
    const glass = new THREE.MeshPhysicalMaterial({ color: '#2a3a42', roughness: 0.02, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.5, envMapIntensity: 1.7, depthWrite: false });
    const box = (g: T.Object3D, mat: T.Material, w: number, h: number, dp: number, x: number, y: number, z: number, cast = true) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, dp), mat); k.position.set(x, y, z); k.castShadow = cast; k.receiveShadow = true; g.add(k); return k; };
    const paint = (w: number, h: number, fn: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    // Soft landscape: used for the view from the room, and for what the glass reflects.
    const land = paint(1536, 768, (g) => {
      const s = g.createLinearGradient(0, 0, 0, 768); s.addColorStop(0, '#8fbbdb'); s.addColorStop(0.42, '#d5e6ee'); s.addColorStop(0.5, '#e8efee'); g.fillStyle = s; g.fillRect(0, 0, 1536, 768);
      g.filter = 'blur(16px)'; g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(rnd() * 1536, 70 + rnd() * 210, 70 + rnd() * 130, 12 + rnd() * 24, 0, 0, 7); g.fill(); }
      g.filter = 'blur(7px)'; for (let row = 0; row < 3; row++) for (let i = 0; i < 70; i++) { const x = rnd() * 1536, r = 24 + rnd() * 34 + row * 7; g.fillStyle = ['#8da595', '#6f8d6b', '#557550'][row] + 'dd'; g.beginPath(); g.arc(x, 386 + row * 16 - rnd() * 44, r, 0, 7); g.fill(); }
      g.filter = 'blur(3px)'; const l = g.createLinearGradient(0, 410, 0, 768); l.addColorStop(0, '#87a368'); l.addColorStop(1, '#6d8b50'); g.fillStyle = l; g.fillRect(0, 424, 1536, 350);
      g.fillStyle = '#7f9b60'; for (let i = 0; i < 60; i++) g.fillRect(rnd() * 1536, 430 + rnd() * 330, 60 + rnd() * 160, 3);
    });
    // Two light sources: the glass reflects a blue sky and a gray street, everything else gets a neutral sky so colors stay true.
    const sky = paint(16, 256, (g) => { const s = g.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, '#ffffff'); s.addColorStop(0.5, '#eef0ee'); s.addColorStop(0.56, '#b7b6a6'); s.addColorStop(1, '#8a8a78'); g.fillStyle = s; g.fillRect(0, 0, 16, 256); });
    const mirror = paint(16, 256, (g) => { const s = g.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, '#eef4f8'); s.addColorStop(0.44, '#c3d2dc'); s.addColorStop(0.5, '#66747a'); s.addColorStop(0.6, '#59645f'); s.addColorStop(1, '#4b524c'); g.fillStyle = s; g.fillRect(0, 0, 16, 256); });
    void mirror;
    const envScene = new THREE.Scene(), domeMat = new THREE.MeshBasicMaterial({ map: land, side: THREE.BackSide }), dome = new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), domeMat); dome.rotation.y = Math.PI / 2; dome.position.y = -11; envScene.add(dome);
    const pm = new THREE.PMREMGenerator(renderer); glass.envMap = pm.fromScene(envScene, 0.01).texture; domeMat.map = sky; dome.rotation.y = 0; dome.position.y = 0; scene.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose(); dome.geometry.dispose();
    const lamp = new THREE.PointLight('#fff4e4', 26, 0, 1.8); lamp.position.set(-3.2, 5.6, -5.5);

    const sun = new THREE.DirectionalLight('#fff1dc', 2.3); sun.position.set(-4.6, 8, 9.5); sun.target.position.set(0, 2.2, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 6; sun.shadow.blurSamples = 16;
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 28 }); root.add(sun, sun.target, lamp);

    // Outside: lapped boards cut round each opening, trim, foundation, lawn, planting.
    const outside = new THREE.Group(), inside = new THREE.Group(), units = new THREE.Group(); root.add(outside, inside, units);
    const W = 12, pos: number[] = [], shade: number[] = [], quad = (a: number[], b: number[], c: number[], e: number[], lo = 1, hi = 1) => { pos.push(...a, ...b, ...c, ...a, ...c, ...e); for (const v of [lo, lo, hi, lo, hi, hi]) shade.push(v, v, v); };
    const spans = (y0: number, y1: number, pad: number) => { let s: [number, number][] = [[-W, W]]; OPEN.forEach((o) => { if (y1 > o.y - o.h / 2 - pad && y0 < o.y + o.h / 2 + pad) s = s.flatMap(([a, b]) => (o.x - o.w / 2 > a && o.x + o.w / 2 < b ? [[a, o.x - o.w / 2 - 0.02], [o.x + o.w / 2 + 0.02, b]] : [[a, b]])) as [number, number][]; }); return s; };
    for (let y = 0.18; y < TOP - 0.05; y += 0.22) for (const [a, b] of spans(y, y + 0.22, 0)) { const t = y + 0.22, k = y + 0.178, lo = 0.055, mid = 0.02, hi = 0.012; quad([a, y, lo], [b, y, lo], [b, k, mid], [a, k, mid]); quad([a, k, mid], [b, k, mid], [b, t, hi], [a, t, hi], 0.86, 0.3); quad([a, y, 0], [b, y, 0], [b, y, lo], [a, y, lo], 0.35, 0.35); }
    const lap = new THREE.BufferGeometry(); lap.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lap.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3)); lap.computeVertexNormals(); m.siding.vertexColors = true;
    const boards = new THREE.Mesh(lap, m.siding); boards.receiveShadow = true; outside.add(boards);
    box(outside, m.trim, W * 2, 0.2, 0.12, 0, 0.09, 0.03); box(outside, m.stone, W * 2, 0.6, 0.2, 0, -0.3, -0.06);
    box(outside, m.trim, W * 2, 0.14, 1, 0, TOP + 0.05, 0.42); box(outside, m.trim, W * 2, 0.34, 0.06, 0, TOP + 0.2, 0.93); box(outside, m.trim, W * 2, 0.2, 0.06, 0, TOP - 0.1, 0.05);
    const turf = paint(512, 512, (g) => { g.fillStyle = '#6f8a4d'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { g.fillStyle = `hsl(${82 + rnd() * 22} ${24 + rnd() * 16}% ${28 + rnd() * 20}%)`; g.fillRect(rnd() * 512, rnd() * 512, 1.5, 4 + rnd() * 5); } }); turf.wrapS = turf.wrapT = THREE.RepeatWrapping; turf.repeat.set(16, 7);
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(24, 11), std({ map: turf, roughness: 1 })); lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, -0.55, 5.4); lawn.receiveShadow = true; outside.add(lawn);
    const leaf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.1, 0.055), std({ side: THREE.DoubleSide, roughness: 0.8 }), 5200), o3 = new THREE.Object3D(), tint = new THREE.Color(); let li = 0;
    for (const [sx, sr] of [[-5.5, 0.62], [-2.62, 0.5], [-2.05, 0.4], [2.05, 0.46], [2.68, 0.56], [5.4, 0.66]] as const) for (let i = 0; i < 866; i++) { const a = rnd() * 6.283, v = Math.acos(rnd() * 1.5 - 0.5), r = sr * (0.8 + rnd() * 0.24); o3.position.set(sx + Math.cos(a) * Math.sin(v) * r * 1.12, -0.5 + sr * 0.72 + Math.cos(v) * r, 0.85 + Math.sin(a) * Math.sin(v) * r); o3.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); o3.updateMatrix(); leaf.setMatrixAt(li, o3.matrix); leaf.setColorAt(li++, tint.setHSL(0.27 + rnd() * 0.05, 0.3 + rnd() * 0.12, 0.17 + rnd() * 0.15)); }
    leaf.count = li; leaf.castShadow = leaf.receiveShadow = true; outside.add(leaf);
    // Roof above the eave, and a soft sky behind it, so no flat color shows at the top.
    const shingle = paint(512, 512, (g) => { g.fillStyle = '#4b4e52'; g.fillRect(0, 0, 512, 512); for (let r = 0; r < 16; r++) for (let i = 0; i < 9; i++) { const x = i * 60 + (r % 2) * 30 - 30; g.fillStyle = `hsl(210 4% ${26 + rnd() * 10}%)`; g.fillRect(x + 1, r * 32 + 1, 58, 30); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, r * 32 + 28, 60, 4); } }); shingle.wrapS = shingle.wrapT = THREE.RepeatWrapping; shingle.repeat.set(12, 3);
    const roof = new THREE.Mesh(new THREE.PlaneGeometry(W * 2 + 1, 6), std({ map: shingle, roughness: 0.9 })); roof.position.set(0, TOP + 0.3 + Math.sin(0.62) * 3, 1.05 - Math.cos(0.62) * 3); roof.rotation.x = -0.62 - Math.PI / 2 + Math.PI; roof.rotation.x = -(Math.PI / 2 - 0.62); roof.receiveShadow = true; outside.add(roof);
    const skyBg = paint(8, 256, (g) => { const s = g.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, '#9ec3df'); s.addColorStop(0.7, '#dcebf2'); s.addColorStop(1, '#eef3f2'); g.fillStyle = s; g.fillRect(0, 0, 8, 256); }); scene.background = skyBg;
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, 1.7), m.mulch); bed.rotation.x = -Math.PI / 2; bed.position.set(0, -0.53, 0.85); bed.receiveShadow = true; outside.add(bed);
    const edge = box(outside, m.stone, W * 2, 0.06, 0.08, 0, -0.52, 1.72, false); edge.receiveShadow = true;

    // Inside: plaster with real openings, floor, casings, a bench.
    const sh = new THREE.Shape([[-W, -0.6], [W, -0.6], [W, TOP + 1.2], [-W, TOP + 1.2]].map(([x, y]) => new THREE.Vector2(x, y)));
    OPEN.forEach((o) => { const a = o.w / 2, b = o.h / 2; sh.holes.push(new THREE.Path([[-a, -b], [-a, b], [a, b], [a, -b]].map(([x, y]) => new THREE.Vector2(o.x + x, o.y + y)))); });
    const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: false }), m.plaster); wall.position.z = -0.225; wall.castShadow = wall.receiveShadow = true; root.add(wall);
    const wood = paint(1024, 1024, (g) => { for (let i = 0; i < 8; i++) { let y = -rnd() * 300; while (y < 1024) { const h = 300 + rnd() * 360; g.fillStyle = `hsl(${29 + rnd() * 5} ${34 + rnd() * 9}% ${52 + rnd() * 10}%)`; g.fillRect(i * 128, y, 127, h - 2); for (let k = 0; k < 22; k++) { g.fillStyle = `rgba(90,55,25,${rnd() * 0.09})`; g.fillRect(i * 128 + rnd() * 122, y, 1 + rnd() * 3, h - 2); } y += h; } g.fillStyle = 'rgba(50,28,12,.55)'; g.fillRect(i * 128 + 126, 0, 2, 1024); } }); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(4.4, 2);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 10), std({ map: wood, roughness: 0.5 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.02, -5.2); floor.receiveShadow = true; root.add(floor);
    box(inside, m.white, W * 2, 0.3, 0.05, 0, 0.13, -0.25);
    OPEN.forEach((o) => {
      const t = 0.2, a = o.w / 2, b = o.h / 2, z = 0.075;
      for (const s of [-1, 1]) { box(outside, m.trim, t, o.h, 0.1, o.x + s * (a + t / 2), o.y, z); box(inside, m.white, 0.24, o.h + 0.02, 0.05, o.x + s * (a + 0.12), o.y, -0.25); }
      box(outside, m.trim, o.w + t * 2, 0.22, 0.1, o.x, o.y + b + 0.11, z); box(outside, m.trim, o.w + 0.58, 0.06, 0.2, o.x, o.y + b + 0.25, 0.12); box(outside, m.trim, o.w + 0.56, 0.11, 0.22, o.x, o.y - b - 0.05, 0.13);
      box(inside, m.white, o.w + 0.48, 0.24, 0.05, o.x, o.y + b + 0.12, -0.25); box(inside, m.white, o.w + 0.66, 0.06, 0.24, o.x, o.y - b - 0.01, -0.3); box(inside, m.white, o.w + 0.46, 0.17, 0.045, o.x, o.y - b - 0.14, -0.25);
    });
    // Room seen dimly through the glass from the street: back wall and gathered curtains.
    const room = new THREE.Group(); root.add(room); box(room, m.dark, 24, 7, 0.1, 0, 3, -4.2, false);
    OPEN.forEach((o) => { for (const s of [-1, 1]) { const w = o.w * 0.24, g = new THREE.PlaneGeometry(w, o.h + 0.3, 40, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w) * 34) * 0.045); g.computeVertexNormals(); const k = new THREE.Mesh(g, m.cloth); k.position.set(o.x + s * (o.w / 2 - w / 2 + 0.03), o.y, -0.5); room.add(k); } });
    const bench = new THREE.Group(); inside.add(bench); box(bench, m.oak, 3, 0.09, 0.72, 0, 0.55, -0.85); for (const s of [-1.35, 1.35]) box(bench, m.oak, 0.09, 0.52, 0.62, s, 0.26, -0.85);
    const pad = new THREE.Mesh(new RoundedBoxGeometry(2.8, 0.17, 0.68, 4, 0.07), m.cushion); pad.position.set(0, 0.68, -0.85); pad.castShadow = pad.receiveShadow = true; bench.add(pad);
    const rugTex = paint(512, 320, (g) => { g.fillStyle = '#d8cdb9'; g.fillRect(0, 0, 512, 320); g.strokeStyle = '#a7553a'; g.lineWidth = 10; g.strokeRect(22, 22, 468, 276); g.strokeStyle = '#4f5d66'; g.lineWidth = 3; g.strokeRect(42, 42, 428, 236); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(90,70,50,${rnd() * 0.08})`; g.fillRect(rnd() * 512, rnd() * 320, 2, 2); } }); m.rug.map = rugTex;
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.9), m.rug); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.005, -2.3); rug.receiveShadow = true; inside.add(rug);
    const throwK = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.05, 0.7, 2, 0.02), m.linen); throwK.position.set(0.9, 0.79, -0.85); throwK.castShadow = true; inside.add(throwK);
    const plant = (x: number, z: number, r: number) => { const g = new THREE.Group(); g.position.set(x, 0, z); inside.add(g); const p = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.42, r * 0.32, r * 0.8, 24), m.pot); p.position.y = r * 0.4; p.castShadow = p.receiveShadow = true; g.add(p);
      const lf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.09), std({ side: THREE.DoubleSide, roughness: 0.7 }), 900); for (let i = 0; i < 900; i++) { const a = rnd() * 6.283, v = Math.acos(rnd() * 1.4 - 0.4), q = r * (0.7 + rnd() * 0.35); o3.position.set(Math.cos(a) * Math.sin(v) * q, r * 0.8 + r * 0.9 + Math.cos(v) * q * 1.3, Math.sin(a) * Math.sin(v) * q); o3.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); o3.updateMatrix(); lf.setMatrixAt(i, o3.matrix); lf.setColorAt(i, tint.setHSL(0.28 + rnd() * 0.05, 0.38 + rnd() * 0.15, 0.2 + rnd() * 0.16)); } lf.castShadow = true; g.add(lf); };
    plant(-4.6, -0.9, 0.62); plant(4.7, -1.1, 0.5);
    const table = new THREE.Group(); table.position.set(3.4, 0, -0.9); inside.add(table); box(table, m.oak, 0.7, 0.05, 0.7, 0, 0.62, 0); for (const [a, b] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) box(table, m.oak, 0.04, 0.6, 0.04, a, 0.3, b);
    const books = box(table, m.cushion, 0.36, 0.07, 0.26, 0, 0.68, 0); books.rotation.y = 0.3; const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 20), m.white); mug.position.set(0.18, 0.71, 0.14); table.add(mug);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), m.white); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, TOP + 1.15, -5.2); inside.add(ceil);
    const fill = new THREE.HemisphereLight('#fdf8ee', '#b39d80', 0.9); inside.add(fill);
    const view = new THREE.Mesh(new THREE.PlaneGeometry(46, 23), new THREE.MeshBasicMaterial({ map: land, toneMapped: false })); view.position.set(0, -1.6, 13); view.rotation.y = Math.PI; inside.add(view);

    // Window units
    let movers: ((k: number) => void)[] = [], now = 0, goal = 0, run = 0, key = '', side = '';
    const member = (g: T.Object3D, w: number, h: number, x: number, y: number, z: number, dp: number) => { box(g, m.out, w, h, dp / 2, x, y, z + dp / 4); box(g, m.in, w, h, dp / 2, x, y, z - dp / 4); };
    const ring = (g: T.Object3D, w: number, h: number, s: number, z: number, dp: number) => { member(g, s, h, -w / 2 + s / 2, 0, z, dp); member(g, s, h, w / 2 - s / 2, 0, z, dp); member(g, w - s * 2, s, 0, h / 2 - s / 2, z, dp); member(g, w - s * 2, s, 0, -h / 2 + s / 2, z, dp); };
    function sash(w: number, h: number, grid: Grid, top: boolean) {
      const g = new THREE.Group(), s = 0.115, gw = w - s * 2, gh = h - s * 2; ring(g, w, h, s, 0, 0.09);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(gw, gh), glass); g.add(p); const back = new THREE.Mesh(p.geometry, glass); back.rotation.y = Math.PI; g.add(back);
      const v: number[] = [], z: number[] = []; let vh = gh, vy = 0;
      if (grid === 'prairie') { const i = Math.min(0.26, gw * 0.2, gh * 0.2); v.push(-gw / 2 + i, gw / 2 - i); z.push(-gh / 2 + i, gh / 2 - i); }
      else if (grid !== 'none' && (grid === 'colonial' || top)) { const c = Math.max(2, Math.round(gw / 0.62)); for (let i = 1; i < c; i++) v.push(-gw / 2 + (gw * i) / c); if (grid === 'colonial') { const r = Math.max(1, Math.round(gh / 0.78)); for (let i = 1; i < r; i++) z.push(-gh / 2 + (gh * i) / r); } else if (gh > 1.9) { vh = gh * 0.3; vy = gh / 2 - vh / 2; z.push(gh / 2 - vh); } }
      v.forEach((x) => member(g, 0.05, vh, x, vy, 0, 0.05)); z.forEach((y) => member(g, gw, 0.05, 0, y, 0, 0.05)); return g;
    }
    function hinged(par: T.Object3D, w: number, h: number, x: number, y: number, z: number, hinge: 'l' | 'r' | 't', grid: Grid) {
      const piv = new THREE.Group(), s = sash(w, h, grid, true); piv.position.set(hinge === 'l' ? x - w / 2 : hinge === 'r' ? x + w / 2 : x, hinge === 't' ? y + h / 2 : y, z + 0.045); s.position.set(hinge === 'l' ? w / 2 : hinge === 'r' ? -w / 2 : 0, hinge === 't' ? -h / 2 : 0, -0.045); piv.add(s); par.add(piv);
      if (hinge === 't') { box(piv, m.steel, 0.02, 0.3, 0.02, -w / 2 + 0.03, -0.3, -0.1); movers.push((k) => { piv.rotation.x = -k * 0.5; }); } else movers.push((k) => { piv.rotation.y = (hinge === 'l' ? -1 : 1) * k * 1.05; });
    }
    function build(styles: Sash[], grid: Grid) {
      units.traverse((x) => { const k = x as T.Mesh; if (k.isMesh) k.geometry.dispose(); }); units.clear(); movers = [];
      styles.forEach((st, i) => {
        const o = OPEN[i], g = new THREE.Group(), f = 0.09, w = o.w - f * 2, h = o.h - f * 2; g.position.set(o.x, o.y, 0); units.add(g); ring(g, o.w, o.h, f, -0.09, 0.28);
        if (st === 'double-hung' || st === 'sliding') {
          const up = st === 'double-hung', a = sash(up ? w : w / 2 + 0.06, up ? h / 2 + 0.06 : h, grid, true), b = sash(up ? w : w / 2 + 0.06, up ? h / 2 + 0.06 : h, grid, !up);
          if (up) { a.position.set(0, h / 4 - 0.03, -0.02); b.position.set(0, -h / 4 + 0.03, -0.12); movers.push((k) => { b.position.y = -h / 4 + 0.03 + k * (h / 2 - 0.3); }); } else { a.position.set(-w / 4 + 0.03, 0, -0.02); b.position.set(w / 4 - 0.03, 0, -0.12); movers.push((k) => { b.position.x = w / 4 - 0.03 - k * (w / 2 - 0.3); }); }
          g.add(a, b);
        } else if (st === 'casement') { if (w < 2.3) hinged(g, w, h, 0, 0, -0.03, 'l', grid); else { hinged(g, w / 2, h, -w / 4, 0, -0.03, 'l', grid); hinged(g, w / 2, h, w / 4, 0, -0.03, 'r', grid); } }
        else if (st === 'awning') hinged(g, w, h, 0, 0, -0.03, 't', grid);
        else { const s = sash(w, h, grid, true); s.position.z = -0.04; g.add(s); }
      });
      movers.forEach((f) => f(now));
    }
    const canvas = renderer.domElement;
    function face(v: 'out' | 'in') { root.rotation.y = v === 'in' ? Math.PI : 0; outside.visible = true; leaf.visible = lawn.visible = v === 'out'; room.visible = v === 'out'; inside.visible = v === 'in'; glass.opacity = v === 'out' ? 0.62 : 0.08; glass.envMapIntensity = v === 'out' ? 1.6 : 0.3; scene.environmentIntensity = v === 'out' ? 0.78 : 0.8; lamp.visible = v === 'in'; sun.position.y = v === 'in' ? 17 : 8; sun.intensity = v === 'in' ? 3.4 : 2.1; draw(); }
    const api = { set(d: Design, c: Hex, open: boolean) {
      m.siding.color.set(c.siding); m.trim.color.set(c.trim); m.out.color.set(c.out); m.in.color.set(c.in);
      const k = d.styles.join() + d.grid; if (k !== key) { key = k; build(d.styles, d.grid); }
      if (side !== d.view) { const first = !side; side = d.view; if (first) face(d.view); else { canvas.style.transition = 'opacity .12s'; canvas.style.opacity = '0'; setTimeout(() => { face(side as 'out' | 'in'); canvas.style.opacity = '1'; }, 130); } }
      const g = open ? 1 : 0; if (g !== goal) { goal = g; const from = now, id = ++run; tween(420, (t) => { if (id !== run) return; now = from + (g - from) * t; movers.forEach((f) => f(now)); }); }
      draw();
    },
    picture(width: number, png = false) { renderer.render(scene, camera); const s = renderer.domElement, c = document.createElement('canvas'); c.width = width; c.height = Math.round((width * s.height) / s.width); c.getContext('2d')!.drawImage(s, 0, 0, c.width, c.height); return c.toDataURL(png ? 'image/png' : 'image/webp', 0.9); },
    mask(width: number) {
      // Flat key colors: siding red, trim green, outside frame blue, inside frame yellow, the rest black.
      const key = new Map<T.Material, T.Material>([[m.siding, new THREE.MeshBasicMaterial({ color: '#ff0000' })], [m.trim, new THREE.MeshBasicMaterial({ color: '#00ff00' })], [m.out, new THREE.MeshBasicMaterial({ color: '#0000ff' })], [m.in, new THREE.MeshBasicMaterial({ color: '#ffff00' })]]);
      const black = new THREE.MeshBasicMaterial({ color: '#000000' }), was = new Map<T.Mesh, T.Material | T.Material[]>(), bg = scene.background, tm = renderer.toneMapping;
      key.forEach((k) => { (k as any).toneMapped = false; }); (black as any).toneMapped = false;
      scene.traverse((x) => { const k = x as T.Mesh; if (!k.isMesh || !k.visible) return; was.set(k, k.material); k.material = key.get(k.material as T.Material) ?? (k.material === glass ? black : black); });
      scene.background = new THREE.Color('#000000'); renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.autoUpdate = false;
      const url = api.picture(width, true);
      was.forEach((mat, k) => { k.material = mat; }); scene.background = bg; renderer.toneMapping = tm; renderer.shadowMap.autoUpdate = true; renderer.shadowMap.needsUpdate = true; draw(); return url;
    },
    splits() {
      camera.updateMatrixWorld(); const v = new THREE.Vector3(), at = (x: number, y: number) => { v.set(x, y, 0.3).applyMatrix4(root.matrixWorld).project(camera); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
      return [0, 1].map((i) => { const x = (OPEN[i].x + OPEN[i].w / 2 + OPEN[i + 1].x - OPEN[i + 1].w / 2) / 2, a = at(x, 7), b = at(x, -1.5); const k = (q: number[], r: number[], y: number) => q[0] + ((r[0] - q[0]) * (y - q[1])) / (r[1] - q[1]); return [k(a, b, 0), k(a, b, 1)] as [number, number]; });
    } };
    now = goal = open0 ? 1 : 0; api.set(d0, c0, open0); return api;
  });
}
