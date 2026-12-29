// Two shots of the same thing from the same spot look like a mistake side by side. Compares small, blurred gray copies.
import sharp from 'sharp';
export const small = async (f) => { const d = await sharp(f, { failOn: "none" }).rotate().greyscale().resize(24, 24, { fit: 'fill' }).blur(1.2).raw().toBuffer(), m = d.reduce((a, b) => a + b, 0) / d.length; const v = [...d].map((x) => x - m), n = Math.hypot(...v) || 1; return v.map((x) => x / n); };
export const likeness = async (a, b) => { const [x, y] = await Promise.all([small(a), small(b)]); return x.reduce((s, v, i) => s + v * y[i], 0); };
/** Keeps the first of each near-identical set. */
export async function withoutTwins(list, fileOf, limit = 0.88) {
  const kept = []; for (const p of list) { const v = await small(fileOf(p)); if (!kept.some((k) => k.v.reduce((s, x, i) => s + x * v[i], 0) > limit)) kept.push({ p, v }); } return kept.map((k) => k.p);
}
