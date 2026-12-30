/** Turns the business's own logo file into a header version and a dark-background version. Colors and shapes are never redrawn. */
import sharp from 'sharp';
import { contrast } from './palette.mjs';
const toHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

export async function readLogo(file) {
  let img = sharp(file, { density: 300 }).ensureAlpha().resize({ width: 1000, height: 1000, fit: 'inside', withoutEnlargement: true });
  let { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  // Black bars above and below, or left and right, come from a screenshot or a video frame: cut them off.
  { const W = info.width, H = info.height, v = (x, y) => { const i = (y * W + x) * 4; return data[i + 3] > 250 ? Math.max(data[i], data[i + 1], data[i + 2]) : 255; }, row = (y, f) => { let n = 0; for (let x = 0; x < W; x++) if (f(v(x, y))) n++; return n / W; }, col = (x, f) => { let n = 0; for (let y = 0; y < H; y++) if (f(v(x, y))) n++; return n / H; }, black = (p) => p < 34, pale = (p) => p > 200;
    const bars = (line, size) => { let a = 0, b = size - 1; while (a < size / 2 && line(a, black) > 0.985) a++; while (b > size / 2 && line(b, black) > 0.985) b--; return a > size * 0.02 && size - 1 - b > size * 0.02 && line(Math.min(a + 3, size - 1), pale) > 0.6 && line(Math.max(b - 3, 0), pale) > 0.6 ? [a + 2, b - 2] : null; };
    const r = bars(row, H), c = r ? null : bars(col, W); if (r || c) { const [a, b] = r ?? c; ({ data, info } = await sharp(data, { raw: { width: W, height: H, channels: 4 } }).extract(r ? { left: 0, top: a, width: W, height: b - a + 1 } : { left: a, top: 0, width: b - a + 1, height: H }).raw().toBuffer({ resolveWithObject: true })); } }
  const { width: w, height: h } = info, at = (x, y) => (y * w + x) * 4, edge = [];
  for (let x = 0; x < w; x += Math.max(1, w >> 6)) edge.push(at(x, 0), at(x, h - 1));
  for (let y = 0; y < h; y += Math.max(1, h >> 6)) edge.push(at(0, y), at(w - 1, y));
  let solid = edge.filter((i) => data[i + 3] > 250).length / edge.length > 0.95, plate = '';
  if (solid) {
    const med = [0, 1, 2].map((c) => edge.map((i) => data[i + c]).sort((a, b) => a - b)[edge.length >> 1]);
    const near = (i, t) => Math.abs(data[i] - med[0]) + Math.abs(data[i + 1] - med[1]) + Math.abs(data[i + 2] - med[2]) < t;
    const flat = edge.filter((i) => near(i, 36)).length / edge.length > 0.95;
    if (flat && (Math.min(...med) > 238 || (Math.min(...med) > 165 && Math.max(...med) - Math.min(...med) < 14))) {
      // White or light gray box around the logo: clear it from the edges inward, so white inside the logo stays.
      const seen = new Uint8Array(w * h), q = []; const push = (x, y) => { if (x >= 0 && y >= 0 && x < w && y < h && !seen[y * w + x]) { seen[y * w + x] = 1; if (near(at(x, y), 42)) q.push([x, y]); } };
      for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); } for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
      while (q.length) { const [x, y] = q.pop(); data[at(x, y) + 3] = 0; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
      solid = false;
    } else plate = flat ? toHex(...med) : 'photo'; // a colored tile or a picture stays as it is
  }
  const bins = new Map(); let dark = 0, light = 0, n = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue; n++;
    const c = toHex(data[i], data[i + 1], data[i + 2]); if (contrast(c, '#ffffff') < 1.6) light++; if (contrast(c, '#101010') < 3.2) dark++;
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]], sat = Math.max(r, g, b) - Math.min(r, g, b);
    if (sat > 50) { const k = `${r >> 5},${g >> 5},${b >> 5}`, v = bins.get(k) ?? [0, 0, 0, 0]; v[0] += r; v[1] += g; v[2] += b; v[3]++; bins.set(k, v); }
  }
  if (!n) throw new Error('the logo file is empty after clearing its background');
  const top = [...bins.values()].sort((a, b) => b[3] - a[3])[0], color = top && top[3] / n > 0.04 ? toHex(top[0] / top[3], top[1] / top[3], top[2] / top[3]) : '';
  const whole = sharp(data, { raw: { width: w, height: h, channels: 4 } }), buf = await (plate ? whole : whole.trim()).png().toBuffer(), m = await sharp(buf).metadata();
  return { buf, width: m.width, height: m.height, color, tile: Boolean(plate), mostlyLight: light / n > 0.6, darkPart: dark / n > 0.12 };
}
/** Writes logo.png, logo-dark.png and, for a squarish logo, favicon.png. A plate is added only where the logo would vanish. */
export async function writeLogo(file, out, darkBg) {
  const L = await readLogo(file), H = 160;
  const put = async (name, plate) => {
    let img = sharp(L.buf).resize({ height: H, width: 640, fit: 'inside' });
    if (plate) { const b = await img.png().toBuffer(), m = await sharp(b).metadata(), p = 18, W = m.width + p * 2, T = m.height + p * 2; img = sharp({ create: { width: W, height: T, channels: 4, background: '#00000000' } }).composite([{ input: Buffer.from(`<svg width="${W}" height="${T}"><rect width="${W}" height="${T}" rx="24" fill="${plate}"/></svg>`) }, { input: b, left: p, top: p }]); }
    await img.png({ compressionLevel: 9 }).toFile(`${out}/${name}`);
  };
  await put('logo.png', L.mostlyLight && !L.tile ? darkBg : '');
  await put('logo-dark.png', L.darkPart && !L.tile ? '#ffffff' : '');
  const square = L.width / L.height > 0.75 && L.width / L.height < 1.33;
  if (square) await sharp(L.buf).resize(96, 96, { fit: 'contain', background: L.mostlyLight ? darkBg : '#ffffff' }).flatten({ background: L.mostlyLight ? darkBg : '#ffffff' }).png().toFile(`${out}/favicon.png`);
  return { color: L.color, square, ratio: L.width / L.height };
}
