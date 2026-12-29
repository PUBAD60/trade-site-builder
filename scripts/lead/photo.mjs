import sharp from 'sharp';
/** Saves a photo upright, at most 2400 px wide. Black bars from a phone screenshot are cut off; a dark photo is left as it is. */
export async function savePhoto(input, file, quality = 86) {
  const flat = await sharp(input).rotate().flatten({ background: '#fff' }).toBuffer(), m = await sharp(flat).metadata(); let img = sharp(flat);
  const { data, info } = await sharp(flat).resize(200, 200, { fit: 'fill' }).greyscale().raw().toBuffer({ resolveWithObject: true });
  const black = (i, row) => { let n = 0; for (let k = 0; k < 200; k++) if (data[(row ? i * 200 + k : k * 200 + i) * info.channels] < 14) n++; return n > 196; };
  const edge = (row) => { let a = 0, b = 199; while (a < 199 && black(a, row)) a++; while (b > a && black(b, row)) b--; return [a / 200, (b + 1) / 200]; };
  const [t, b] = edge(true), [l, r] = edge(false), W = Math.round((r - l) * m.width), H = Math.round((b - t) * m.height);
  if ((r - l < 0.96 || b - t < 0.96) && W > 200 && H > 200) { const pad = 4, left = Math.round(l * m.width) + (l ? pad : 0), top = Math.round(t * m.height) + (t ? pad : 0); img = img.extract({ left, top, width: Math.min(m.width - left, W - (l ? pad : 0) - (r < 1 ? pad : 0)), height: Math.min(m.height - top, H - (t ? pad : 0) - (b < 1 ? pad : 0)) }); }
  return img.resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality }).toFile(file);
}
