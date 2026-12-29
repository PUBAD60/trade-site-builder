/**
 * One brand color in, a full palette out. Every pair the sites use is adjusted until it passes:
 * text and buttons 4.5:1 or more, body ink and text on dark 7:1, button edge against the page 3:1.
 */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
export function hsl(h) {
  const [r, g, b] = rgb(h).map((v) => v / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, H = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [H * 60, s, l];
}
export function hex([h, s, l]) {
  const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
  return `#${f(0)}${f(8)}${f(4)}`;
}
/** Darkens (or lightens) a color a little at a time until it passes against every background given. */
function until([h, s, l], step, tests) {
  for (let i = 0; i < 200; i++) { const c = hex([h, s, l]); if (tests.every(([bg, min]) => contrast(c, bg) >= min)) return c; l = Math.max(0, Math.min(1, l + step)); }
  throw new Error('palette: no shade of this color passes');
}
export const PAIRS = (c) => {
  const on = (bg) => (contrast('#ffffff', bg) >= contrast('#101010', bg) ? '#ffffff' : '#101010');
  return [
    ['ink on page', c.ink, c.bg, 7], ['ink on surface', c.ink, c.surface, 7], ['muted on page', c.muted, c.bg, 4.5], ['muted on surface', c.muted, c.surface, 4.5],
    ['link on page', c.primary, c.bg, 4.5], ['link on surface', c.primary, c.surface, 4.5], ['text on button', on(c.primary), c.primary, 4.5],
    ['text on accent', on(c.accent), c.accent, 4.5], ['text on dark', on(c.dark), c.dark, 7],
  ];
};
export const checkPalette = (c) => PAIRS(c).map(([n, a, b, min]) => ({ pair: n, ratio: Math.round(contrast(a, b) * 100) / 100, min })).filter((p) => p.ratio < p.min);

export function palette(brand, base) {
  if (!brand) return { ...base };
  if (!/^#[0-9a-f]{6}$/i.test(brand)) throw new Error(`brand color must be 6-digit hex, got "${brand}"`);
  const [h, s, l] = hsl(brand), gray = s < 0.12, tint = gray ? 0.03 : Math.min(0.28, s);
  const bg = '#ffffff', surface = hex([h, tint, 0.955]), P = [[bg, 4.5], [surface, 4.5], ['#ffffff', 4.5]];
  // Yellow, gold and lime turn to mud when darkened. There the button is near-black and the brand color is kept as the accent.
  const muddy = !gray && h >= 38 && h <= 82 && l > 0.38;
  const primary = muddy ? until([h, 0.3, 0.16], -0.01, P) : until([h, gray ? s : Math.min(s, 0.92), Math.min(l, 0.6)], -0.005, P);
  const onA = (c) => Math.max(contrast(c, '#ffffff'), contrast(c, '#101010')) >= 4.5;
  let accent = muddy ? brand.toLowerCase() : hex([h, gray ? s : Math.min(1, s), Math.min(0.42, hsl(primary)[2] + 0.06)]);
  if (!onA(accent)) accent = primary;
  // A template whose accent is used as text needs an accent that reads on the page.
  if (contrast(base.accent, base.bg) >= 4.5 && contrast(accent, surface) < 4.5) accent = until(hsl(accent), -0.005, [[bg, 4.5], [surface, 4.5]]);
  return { bg, surface, ink: until([h, Math.min(tint, 0.22), 0.11], -0.005, [[bg, 12], [surface, 12]]), muted: until([h, Math.min(tint, 0.12), 0.32], -0.005, [[bg, 7], [surface, 7]]), line: hex([h, Math.min(tint, 0.16), 0.85]), primary, accent, dark: until([h, Math.min(gray ? 0.04 : 0.36, s), 0.12], -0.005, [['#ffffff', 13]]) };
}
