/** Paving, siding, bark and sky drawn on canvas, so nothing extra is downloaded. */
import type * as T from 'three';
export type Rnd = () => number;
export const rng = (s: number): Rnd => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
type Ctx = CanvasRenderingContext2D;
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
function speckle(g: Ctx, w: number, h: number, n: number, a: number, r: Rnd) { for (let i = 0; i < n; i++) { g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a * r()})` : `rgba(0,0,0,${a * r()})`; const s = 1 + r() * 2.4; g.fillRect(r() * w, r() * h, s, s); } }
type Pt = [number, number];
/** Cut polygon p by the line halfway between a and b, keeping a's side, pulled in by gap. */
function cut(p: Pt[], a: Pt, b: Pt, gap: number): Pt[] {
  const nx = b[0] - a[0], ny = b[1] - a[1], l = Math.hypot(nx, ny), ux = nx / l, uy = ny / l, m = (a[0] + b[0]) / 2 * ux + (a[1] + b[1]) / 2 * uy - gap;
  const out: Pt[] = [], d = (q: Pt) => q[0] * ux + q[1] * uy - m;
  p.forEach((q, i) => { const n = p[(i + 1) % p.length], dq = d(q), dn = d(n); if (dq <= 0) out.push(q); if ((dq < 0 && dn > 0) || (dq > 0 && dn < 0)) { const t = dq / (dq - dn); out.push([q[0] + (n[0] - q[0]) * t, q[1] + (n[1] - q[1]) * t]); } });
  return out;
}
function round(g: Ctx, p: Pt[], r: number) { const n = p.length; g.beginPath(); const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.moveTo(...mid(p[n - 1], p[0])); p.forEach((q, i) => g.arcTo(q[0], q[1], ...mid(q, p[(i + 1) % n]), r)); g.closePath(); }

/** Colour + height maps for a patio of w x d metres. */
export function paving(THREE: typeof T, kind: string, w: number, d: number, aniso: number) {
  const px = 150, W = Math.round(w * px), H = Math.round(d * px), [c, g] = canvas(W, H), [b, h] = canvas(W, H), r = rng(7);
  const joint = { flagstone: '#8b7f6d', paver: '#77776f', brick: '#8f8375', gravel: '#a59b8a' }[kind]!;
  g.fillStyle = joint; g.fillRect(0, 0, W, H); h.fillStyle = '#3a3a3a'; h.fillRect(0, 0, W, H);
  const lift = () => { h.fillStyle = shade('#c8c8c8', 0.9 + r() * 0.2); };
  if (kind === 'flagstone') {
    const s = 0.78 * px, pts: Pt[] = [];
    for (let y = -1; y * s < H + s; y++) for (let x = -1; x * s < W + s; x++) pts.push([(x + 0.5 + (y % 2) * 0.45 + (r() - 0.5) * 0.72) * s, (y + 0.5 + (r() - 0.5) * 0.72) * s]);
    const tones = ['#bfa084', '#b3937a', '#c7ad91', '#b0a08f', '#b58d76', '#cbb598', '#a59787'];
    for (const a of pts) {
      let p: Pt[] = [[a[0] - s * 2, a[1] - s * 2], [a[0] + s * 2, a[1] - s * 2], [a[0] + s * 2, a[1] + s * 2], [a[0] - s * 2, a[1] + s * 2]];
      for (const o of pts) if (o !== a && Math.abs(o[0] - a[0]) < s * 2.4 && Math.abs(o[1] - a[1]) < s * 2.4) p = cut(p, a, o, 3.4);
      if (p.length < 3) continue;
      const base = tones[Math.floor(r() * tones.length)];
      g.save(); round(g, p, 9); g.fillStyle = shade(base, 0.9 + r() * 0.16); g.fill(); g.clip();
      for (let i = 0; i < 9; i++) { g.fillStyle = shade(base, 0.82 + r() * 0.36); g.globalAlpha = 0.16; g.beginPath(); g.ellipse(a[0] + (r() - 0.5) * s, a[1] + (r() - 0.5) * s, s * (0.12 + r() * 0.4), s * (0.06 + r() * 0.2), r() * 3, 0, 7); g.fill(); }
      g.restore(); lift(); round(h, p, 9); h.fill();
    }
    speckle(g, W, H, 26000, 0.09, r);
  } else if (kind === 'paver') {
    const a = 0.9 * px, k = 0.6 * px;
    for (let y = 0, j = 0; y < H; y += k, j++) for (let x = -((j % 3) * a) / 3; x < W; x += a) { g.fillStyle = shade('#c9c7be', 0.92 + r() * 0.13); g.fillRect(x + 1.5, y + 1.5, a - 3, k - 3); lift(); h.fillRect(x + 1.5, y + 1.5, a - 3, k - 3); }
    speckle(g, W, H, 60000, 0.1, r);
  } else if (kind === 'brick') {
    const u = 0.1 * px, tones = ['#a5563d', '#96492f', '#b0654a', '#8a4632', '#a96046'];
    const brick = (x: number, y: number, bw: number, bh: number) => { g.fillStyle = shade(tones[Math.floor(r() * tones.length)], 0.9 + r() * 0.2); g.fillRect(x * u + 0.9, y * u + 0.9, bw * u - 1.8, bh * u - 1.8); lift(); h.fillRect(x * u + 0.9, y * u + 0.9, bw * u - 1.8, bh * u - 1.8); };
    for (let y = -1; y * u < H; y++) for (let x = -1; x * u < W; x++) { const m = (((x - y) % 4) + 4) % 4; if (m === 0) brick(x, y, 2, 1); else if (m === 3) brick(x, y, 1, 2); }
    speckle(g, W, H, 40000, 0.12, r);
  } else {
    const tones = ['#b9ae9c', '#cfc6b6', '#9d9382', '#d9d2c5', '#8d8577', '#c2a98c'];
    for (let i = 0; i < 30000; i++) { const x = r() * W, y = r() * H, a = 1.8 + r() * 3.2, e = a * (0.6 + r() * 0.4), t = r() * 3; g.fillStyle = 'rgba(40,32,22,.28)'; g.beginPath(); g.ellipse(x + 1, y + 1.4, a, e, t, 0, 7); g.fill(); g.fillStyle = shade(tones[Math.floor(r() * tones.length)], 0.88 + r() * 0.24); g.beginPath(); g.ellipse(x, y, a, e, t, 0, 7); g.fill(); h.fillStyle = shade('#c8c8c8', 0.6 + r() * 0.5); h.beginPath(); h.ellipse(x, y, a, e, t, 0, 7); h.fill(); }
  }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = aniso;
  const bump = new THREE.CanvasTexture(b); bump.anisotropy = aniso;
  return { map, bump };
}
/** Mottled ground: lawn or mulch. */
export function ground(THREE: typeof T, tones: string[], repeat: [number, number], n = 30000, size = 3) {
  const [c, g] = canvas(512, 512), r = rng(21); g.fillStyle = tones[0]; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) { g.save(); g.translate(r() * 512, r() * 512); g.rotate(r() * 6.3); g.fillStyle = shade(tones[Math.floor(r() * tones.length)], 0.8 + r() * 0.4); g.fillRect(0, 0, size * (1 + r() * 2.5), size * (0.3 + r() * 0.5)); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; return t;
}
export function siding(THREE: typeof T, rows: number) {
  const [c, g] = canvas(256, 1024), r = rng(4), k = 1024 / rows;
  for (let i = 0; i < rows; i++) { const y = i * k; g.fillStyle = shade('#dcdbd2', 0.97 + r() * 0.05); g.fillRect(0, y, 256, k); g.fillStyle = 'rgba(30,34,30,.42)'; g.fillRect(0, y + k - 5, 256, 5); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, y, 256, 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
/** The lit room seen through the doors at dusk. */
export function interior(THREE: typeof T) {
  const [c, g] = canvas(768, 448), w = g.createLinearGradient(0, 0, 0, 448); w.addColorStop(0, '#c98f55'); w.addColorStop(0.55, '#e0a865'); w.addColorStop(0.78, '#a86d3d'); w.addColorStop(0.8, '#6b4428'); w.addColorStop(1, '#4a2f1d'); g.fillStyle = w; g.fillRect(0, 0, 768, 448);
  g.filter = 'blur(14px)'; for (const [x, y, a] of [[150, 130, 90], [560, 110, 120], [370, 60, 70]]) { g.fillStyle = 'rgba(255,226,170,.75)'; g.beginPath(); g.arc(x, y, a, 0, 7); g.fill(); }
  g.filter = 'blur(2px)'; g.fillStyle = '#7b5233'; g.fillRect(60, 120, 120, 88); g.fillStyle = '#a97a4e'; g.fillRect(70, 130, 100, 68); // picture
  g.fillStyle = '#4d3526'; g.fillRect(300, 292, 250, 66); g.fillRect(300, 248, 250, 56); g.fillRect(286, 268, 30, 92); g.fillRect(536, 268, 30, 92); // sofa
  g.fillStyle = '#3f2b1e'; g.fillRect(640, 170, 6, 190); g.fillStyle = '#fff0cd'; g.beginPath(); g.moveTo(612, 176); g.lineTo(674, 176); g.lineTo(660, 126); g.lineTo(626, 126); g.fill(); // lamp
  for (const x of [0, 716]) for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#d9b382' : '#c49a68'; g.fillRect(x + i * 11, 0, 11, 400); } // curtains
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** What the glass doors reflect by day. */
export function reflection(THREE: typeof T) {
  const [c, g] = canvas(256, 256), r = rng(9), s = g.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, '#a9bfca'); s.addColorStop(0.45, '#8ea5a6'); s.addColorStop(0.62, '#4f5c50'); s.addColorStop(1, '#353f38'); g.fillStyle = s; g.fillRect(0, 0, 256, 256); g.filter = 'blur(5px)';
  for (let i = 0; i < 26; i++) { g.fillStyle = shade('#52624c', 0.85 + r() * 0.35); g.beginPath(); g.ellipse(r() * 256, 120 + r() * 60, 14 + r() * 26, 16 + r() * 34, 0, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function aspenBark(THREE: typeof T) {
  const [c, g] = canvas(128, 512), r = rng(3); g.fillStyle = '#e4e2d6'; g.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(38,36,30,${0.35 + r() * 0.5})`; g.beginPath(); g.ellipse(r() * 128, r() * 512, 3 + r() * 15, 1 + r() * 3, 0, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Sky, foothills and a soft tree line, wrapped round the back of the yard. */
export function backdrop(THREE: typeof T, dusk: boolean) {
  const [c, g] = canvas(2048, 512), r = rng(12), s = g.createLinearGradient(0, 0, 0, 512);
  (dusk ? [[0, '#16233c'], [0.38, '#33476a'], [0.58, '#8a7f92'], [0.68, '#d9a58a']] : [[0, '#7fb0d6'], [0.45, '#bcd7e6'], [0.68, '#e9f0ee']]).forEach(([o, k]) => s.addColorStop(o as number, k as string));
  g.fillStyle = s; g.fillRect(0, 0, 2048, 512);
  const ridge = (y: number, amp: number, col: string, f: number) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 2048; x += 8) g.lineTo(x, y - amp * (Math.sin(x * f) * 0.5 + Math.sin(x * f * 2.7 + 1) * 0.3 + Math.sin(x * f * 6.1) * 0.14)); g.lineTo(2048, 512); g.fill(); };
  g.filter = 'blur(2px)'; ridge(330, 34, dusk ? '#5f6580' : '#a9bfcc', 0.0061); ridge(350, 22, dusk ? '#434c62' : '#8fa8b0', 0.0094);
  g.filter = 'blur(4px)';
  for (let k = 0; k < 3; k++) for (let i = 0; i < 90; i++) { g.fillStyle = shade(dusk ? '#1f2b2b' : ['#7b9668', '#6a8658', '#587548'][k], 0.8 + r() * 0.35); const x = r() * 2048, w = 18 + r() * 34; g.beginPath(); g.ellipse(x, 392 + k * 16, w, 26 + r() * 40, 0, 0, 7); g.fill(); }
  g.fillStyle = dusk ? '#1b2625' : '#587548'; g.fillRect(0, 420, 2048, 92);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
