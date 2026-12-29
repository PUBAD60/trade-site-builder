/** Drawn textures for the 3D house. Small canvases, repeated, so there is nothing to download. */
import type * as T from 'three';
type Three = typeof T;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const vary = (hex: string, amt: number) => { const n = parseInt(hex.slice(1), 16), k = 1 + (rnd() - 0.5) * amt; const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k)))); return `rgb(${c[0]},${c[1]},${c[2]})`; };
function make(THREE: Three, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1], color = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const grain = (g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, dark = true) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${dark ? '0,0,0' : '255,255,255'},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } };
/** Oak planks */
export const wood = (THREE: Three, rep: [number, number]) => make(THREE, 512, 512, (g) => {
  const rows = 8, rh = 512 / rows;
  for (let r = 0; r < rows; r++) { let x = -rnd() * 300; while (x < 512) { const w = 180 + rnd() * 220; g.fillStyle = vary('#a5764b', 0.22); g.fillRect(x, r * rh, w, rh); g.strokeStyle = 'rgba(70,40,15,.12)'; for (let k = 0; k < 7; k++) { g.beginPath(); const y = r * rh + 4 + rnd() * (rh - 8); g.moveTo(x, y); g.bezierCurveTo(x + w * 0.3, y + (rnd() - 0.5) * 6, x + w * 0.7, y + (rnd() - 0.5) * 6, x + w, y); g.stroke(); } g.fillStyle = 'rgba(60,35,15,.35)'; g.fillRect(x, r * rh, 1.5, rh); x += w; } g.fillStyle = 'rgba(60,35,15,.3)'; g.fillRect(0, r * rh, 512, 1.5); }
  grain(g, 512, 512, 2500, 0.06);
}, rep);
/** Square tiles with grout */
export const tile = (THREE: Three, base: string, grout: string, cols: number, rows: number, rep: [number, number], amt = 0.06, marble = false) => make(THREE, 512, 512, (g) => {
  g.fillStyle = grout; g.fillRect(0, 0, 512, 512); const cw = 512 / cols, ch = 512 / rows, gap = 3;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const off = rows > cols ? 0 : 0; g.fillStyle = vary(base, amt); g.fillRect(c * cw + gap / 2 + off, r * ch + gap / 2, cw - gap, ch - gap);
    if (marble) { g.strokeStyle = 'rgba(120,120,128,.18)'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { g.beginPath(); let x = c * cw + rnd() * cw, y = r * ch; g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (rnd() - 0.4) * cw * 0.3; y += ch / 6; g.lineTo(x, y); } g.stroke(); } }
    const lg = g.createLinearGradient(c * cw, r * ch, c * cw + cw, r * ch + ch); lg.addColorStop(0, 'rgba(255,255,255,.10)'); lg.addColorStop(1, 'rgba(0,0,0,.05)'); g.fillStyle = lg; g.fillRect(c * cw + gap / 2, r * ch + gap / 2, cw - gap, ch - gap);
  }
}, rep);
/** Running-bond subway tile */
export const subway = (THREE: Three, rep: [number, number]) => make(THREE, 512, 256, (g) => {
  g.fillStyle = '#cfd3d4'; g.fillRect(0, 0, 512, 256); const rows = 8, rh = 256 / rows, bw = 128;
  for (let r = 0; r < rows; r++) for (let x = r % 2 ? -bw / 2 : 0; x < 512; x += bw) { g.fillStyle = vary('#f4f3ef', 0.03); g.fillRect(x + 1.5, r * rh + 1.5, bw - 3, rh - 3); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 3, r * rh + 3, bw - 6, 3); }
}, rep);
/** Smooth stucco */
export const stucco = (THREE: Three, base: string, rep: [number, number]) => make(THREE, 256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); grain(g, 256, 256, 6000, 0.07); grain(g, 256, 256, 3000, 0.08, false); }, rep);
/** Concrete slab */
export const concrete = (THREE: Three, rep: [number, number]) => make(THREE, 256, 256, (g) => { g.fillStyle = '#a9a7a1'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '0,0,0' : '255,255,255'},.035)`; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 10 + rnd() * 40, 0, 7); g.fill(); } grain(g, 256, 256, 5000, 0.08); }, rep);
/** Barrel roof tiles in rows */
export const roof = (THREE: Three, rep: [number, number]) => make(THREE, 256, 256, (g) => {
  const rows = 6, rh = 256 / rows, cols = 8, cw = 256 / cols;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = c * cw + (r % 2 ? cw / 2 : 0), base = vary('#a8583a', 0.18); const lg = g.createLinearGradient(x, 0, x + cw, 0); lg.addColorStop(0, 'rgba(0,0,0,.28)'); lg.addColorStop(0.45, base); lg.addColorStop(0.55, base); lg.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = base; g.fillRect(x, r * rh, cw, rh); g.fillStyle = lg; g.fillRect(x, r * rh, cw, rh); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, r * rh + rh - 3, cw, 3); if (x + cw > 256) { g.fillStyle = base; g.fillRect(x - 256, r * rh, cw, rh); g.fillStyle = lg; } }
  grain(g, 256, 256, 1500, 0.1);
}, rep);
/** Desert gravel yard */
export const gravel = (THREE: Three, rep: [number, number]) => make(THREE, 256, 256, (g) => { g.fillStyle = '#9d8467'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 3200; i++) { g.fillStyle = vary(['#b39a7a', '#87705a', '#c4ad8f', '#76634f'][i % 4], 0.2); g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 1 + rnd() * 2.4, 1 + rnd() * 1.8, rnd() * 3, 0, 7); g.fill(); } }, rep);
/** Sky with far mountains, for a backdrop */
export const sky = (THREE: Three) => make(THREE, 1024, 512, (g) => {
  const lg = g.createLinearGradient(0, 0, 0, 512); lg.addColorStop(0, '#7fb2dd'); lg.addColorStop(0.55, '#bcd8ec'); lg.addColorStop(0.78, '#ecdcc6'); lg.addColorStop(1, '#e8d2b4'); g.fillStyle = lg; g.fillRect(0, 0, 1024, 512);
  const ridge = (y0: number, amp: number, col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 512); let y = y0; for (let x = 0; x <= 1024; x += 8) { y += (rnd() - 0.5) * amp; y = Math.max(y0 - 60, Math.min(y0 + 20, y)); g.lineTo(x, y + Math.sin(x / 160) * 18); } g.lineTo(1024, 512); g.fill(); };
  ridge(372, 9, 'rgba(150,140,150,.55)'); ridge(400, 7, 'rgba(160,128,110,.6)');
}, [1, 1]);
