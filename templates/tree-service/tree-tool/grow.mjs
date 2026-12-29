// node templates/tree-service/tree-tool/grow.mjs
// Grows the oak once (space colonisation: twigs grow toward points scattered in leaf clumps), works out limb thickness,
// then marks which limbs each kind of work removes. Writes public/tree/oak.bin.
// Units are metres. Rows of 6 x Int16: x*1000, y*1000, z*1000, parent, radius*10000, flags.
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
let s = Number(process.argv[2] ?? 11); const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 0.9;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), len = (a) => Math.hypot(...a), norm = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };

// 1. Leaf clumps inside an uneven oak crown, heavier toward the outside and leaning to the house (+x).
const C = [0.5, 7.0, 0], pts = [];
const reach = (d) => { // crown radius by direction
  const a = Math.atan2(d[2], d[0]), up = d[1];
  const wob = 1 + 0.1 * Math.sin(3 * a + 1) + 0.08 * Math.sin(5 * a + 2 + up * 3) + 0.06 * Math.sin(7 * up + a);
  const rx = d[0] > 0 ? 6.0 : 5.3, ry = up > 0 ? 4.7 : 3.9, rz = 5.0;
  return wob / Math.sqrt((d[0] / rx) ** 2 + (d[1] / ry) ** 2 + (d[2] / rz) ** 2);
};
const clumps = [];
for (let tries = 0; clumps.length < 105 && tries < 9000; tries++) {
  const d = norm([g(), g() * 0.95 + 0.12, g()]), k = 0.4 + 0.53 * Math.sqrt(rnd()), p = add(C, d, reach(d) * k);
  if (p[1] < 3.5) continue;
  if (clumps.some((q) => len(sub(p, q)) < 1.28)) continue;
  clumps.push(p);
}
for (const c of clumps) { const r = 0.62 + rnd() * 0.42; for (let i = 0; i < 30; i++) pts.push([c[0] + g() * r * 1.25, c[1] + g() * r * 0.8, c[2] + g() * r * 1.25]); }

// 2. Trunk with a slight lean and S-curve, then grow.
const P = [], par = []; const push = (p, q) => { P.push(p); par.push(q); return P.length - 1; };
let last = push([0, 0, 0], -1); const STEP = 0.24;
for (let y = STEP; y < 5.4; y += STEP) last = push([0.1 * Math.sin(y * 0.9) + y * 0.035, y, 0.07 * Math.sin(y * 1.2 + 1)], last);
// a few starter scaffold limbs, so the big forks sit where a real oak forks
for (const [h, a, up, n] of [[10, 0.35, 0.5, 9], [12, 2.5, 0.55, 9], [14, 4.3, 0.6, 8], [16, 1.35, 0.75, 8], [18, 3.4, 0.8, 8], [20, 5.6, 0.85, 8]]) {
  let q = h, d = norm([Math.cos(a), up, Math.sin(a)]);
  for (let i = 0; i < n; i++) { d = norm(add(d, [g() * 0.22, 0.05 + g() * 0.12, g() * 0.22])); q = push(add(P[q], d, STEP), q); }
}
const INF = 3.4, KILL = 0.4; let live = pts.slice();
for (let it = 0; it < 190 && live.length; it++) {
  const pull = new Map();
  for (const a of live) { let bi = -1, bd = INF; for (let i = 9; i < P.length; i++) { const d = Math.hypot(P[i][0] - a[0], P[i][1] - a[1], P[i][2] - a[2]); if (d < bd) { bd = d; bi = i; } } if (bi >= 0) { const v = norm(sub(a, P[bi])); pull.set(bi, add(pull.get(bi) ?? [0, 0, 0], v)); } }
  if (!pull.size) break; const n0 = P.length;
  for (const [i, v] of pull) { const back = par[i] >= 0 ? norm(sub(P[i], P[par[i]])) : [0, 1, 0]; const d = norm(add(add(norm(v), back, 0.45), [g() * 0.3, g() * 0.25 + 0.03, g() * 0.3])); const np = add(P[i], d, STEP); if (P.some((q, j) => par[j] === i && len(sub(q, np)) < 0.08)) continue; push(np, i); }
  live = live.filter((a) => { for (let i = n0; i < P.length; i++) if (len(sub(P[i], a)) < KILL) return false; return true; });
  if (P.length === n0 || P.length > 5200) break;
}
const N = P.length, kids = P.map(() => []); par.forEach((q, i) => q >= 0 && kids[q].push(i));

// 3. Limb thickness from the twigs it carries.
const R = new Float64Array(N), tips = new Float64Array(N);
for (let i = N - 1; i >= 0; i--) { if (!kids[i].length) { R[i] = 0.0085; tips[i] = 1; } else { let a = 0; for (const k of kids[i]) { a += R[k] ** 2.35; tips[i] += tips[k]; } R[i] = Math.max(a ** (1 / 2.35), 0.0085) + 0.00025; } }
for (let i = 0; i < N; i++) if (R[i] > 0.04) R[i] *= 1 + 0.28 * Math.min(1, (R[i] - 0.04) / 0.12);
for (let i = 0; i < 9; i++) R[i] *= 1 + 0.75 * Math.exp(-P[i][1] * 2.6);

const under = (i) => { const o = [i]; for (let k = 0; k < o.length; k++) o.push(...kids[o[k]]); return o; };
const DEAD = 1, THIN = 2, RAISE = 4, REDUCE = 8, TOP = 16, flags = new Uint16Array(N), mark = (i, f) => under(i).forEach((k) => { flags[k] |= f; });
const main = (i) => kids[i].slice().sort((a, b) => R[b] - R[a])[0];
const side = []; for (let i = 0; i < N; i++) if (par[i] >= 0 && main(par[i]) !== i) side.push(i);
const mean = (i, ax) => { const u = under(i); return u.reduce((t, k) => t + P[k][ax], 0) / u.length; };
const shuffled = side.map((i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
// dead limbs: scattered, a couple of them big enough to worry about
let dead = 0; for (const i of shuffled) { const n = under(i).length; if (dead < 17 && n > (dead < 5 ? 32 : 12) && n < (dead < 5 ? 80 : 34) && P[i][1] > 4 && Math.hypot(P[i][0] - 0.5, P[i][2]) > (dead < 5 ? 1.6 : 0) && P[i][2] > (dead < 5 ? 0.2 : -9) && !under(i).some((k) => flags[k] & DEAD)) { mark(i, DEAD); dead++; } }
// thinning: about a fifth of the live twigs, taken evenly through the crown, small limbs only
let cut = 0; const want = tips[0] * 0.21, taken = [];
for (const i of shuffled) { if (cut > want) break; const n = tips[i]; if (n < 3 || n > 13 || R[i] > 0.055 || flags[i] & (DEAD | THIN)) continue; if (taken.some((q) => len(sub(P[q], P[i])) < 0.8)) continue; if (under(i).some((k) => flags[k] & THIN)) continue; mark(i, THIN); taken.push(i); cut += n; }
// raising: whole low side limbs
for (const i of side) { if (flags[i] & RAISE || R[i] > 0.15) continue; if (mean(i, 1) < 5.35 && under(i).length > 5) mark(i, RAISE); }
for (let i = 24; i < N; i++) if (!(flags[i] & RAISE) && P[i][1] < 4.15 && R[i] < 0.05) mark(i, RAISE);
// reduction: cut the house side back to side branches, ease the top
for (let i = 24; i < N; i++) { if (flags[i] & REDUCE) continue; const j = 0.45 * Math.sin(P[i][2] * 1.9 + P[i][1] * 1.3) + 0.4 * Math.sin(P[i][1] * 2.7 + 1) + 0.12; if (P[i][0] > 4.15 + j || P[i][1] > 10.85 + j + 0.25 * Math.sin(P[i][0] * 2)) mark(i, REDUCE); }
// topping: everything above a flat line, and every fine twig
for (let i = 24; i < N; i++) { if (flags[i] & TOP) continue; if (P[i][1] > 6.7 + 0.25 * Math.sin(i) || Math.hypot(P[i][0], P[i][2]) > 3.1 || R[i] < 0.042) mark(i, TOP); }

const out = new Int16Array(N * 6); for (let i = 0; i < N; i++) out.set([P[i][0] * 1000, P[i][1] * 1000, P[i][2] * 1000, par[i], R[i] * 10000, flags[i]].map(Math.round), i * 6);
const dir = fileURLToPath(new URL('../public/tree/', import.meta.url)); mkdirSync(dir, { recursive: true }); writeFileSync(dir + 'oak.bin', new Uint8Array(out.buffer));
const c = (f) => Array.from(flags).filter((x) => x & f).length;
console.log({ nodes: N, tips: tips[0], trunk: R[0].toFixed(3), clumps: clumps.length, dead: c(1), thin: (cut / tips[0]).toFixed(2), raise: c(4), reduce: c(8), top: c(16), reduceTips: (Array.from(tips).filter((v, i) => !kids[i].length && flags[i] & REDUCE).length / tips[0]).toFixed(2), raiseTips: (Array.from(tips).filter((v, i) => !kids[i].length && flags[i] & RAISE).length / tips[0]).toFixed(2), top_y: Math.max(...P.map((p) => p[1])).toFixed(1), kb: (out.byteLength / 1024).toFixed(0) });
// A flat silhouette of the same oak for the height drawings: trunk and limbs as strokes, leaf clumps as uneven outlines. 100 units tall.
{
  const k = 100 / Math.max(...P.map((p) => p[1] + 0.35)), f = (n) => n.toFixed(1).replace('.0', '').replace('-0.', '-.').replace(/^0\./, '.'); let limb = '', leaf = '';
  const done = new Set(); for (let i = 1; i < N; i++) { if (R[i] < 0.05 || done.has(i)) continue; let j = i; const run = [par[i], i]; done.add(i); while ((j = main(j)) !== undefined && R[j] >= 0.05) { run.push(j); done.add(j); } for (let a = 0; a < run.length - 1; a += 5) { const part = run.slice(a, a + 6), w = R[part[Math.floor(part.length / 2)]] * 2 * k; limb += `<path d="M${part.filter((_, n) => n % 3 === 0 || n === part.length - 1).map((n) => f(P[n][0] * k) + ' ' + f(-P[n][1] * k)).join('L')}" stroke-width="${f(Math.max(w, 0.7))}"/>`; } }
  const grid = new Map(); for (let i = 0; i < N; i++) { if (kids[i].length || flags[i] & DEAD) continue; const key = Math.round(P[i][0] / 1) + ',' + Math.round(P[i][1] / 1); if (!grid.has(key)) grid.set(key, P[i]); }
  for (const p of grid.values()) { const n = 6, a0 = rnd() * 6, r0 = 0.52 + rnd() * 0.24, at = (i, m) => { const a = a0 + (i / n) * 6.283, r = r0 * m; return f((p[0] + Math.cos(a) * r) * k) + ' ' + f(-(p[1] + Math.sin(a) * r) * k); }; leaf += 'M' + at(0, 0.9) + Array.from({ length: n }, (_, i) => 'Q' + at(i + 0.5, 1.25 + rnd() * 0.35) + ' ' + at(i + 1, i === n - 1 ? 0.9 : 0.8 + rnd() * 0.2)).join('') + 'Z'; }
  const root = `M${f(-0.62 * k)} 0Q${f(-0.36 * k)} ${f(-0.3 * k)} ${f(-0.3 * k)} ${f(-1.4 * k)}L${f(0.42 * k)} ${f(-1.4 * k)}Q${f(0.4 * k)} ${f(-0.3 * k)} ${f(0.66 * k)} 0Z`;
  writeFileSync(fileURLToPath(new URL('../src/lib/oak-shape.ts', import.meta.url)), `// Written by tree-tool/grow.mjs\nexport const limbs = ${JSON.stringify(limb)};\nexport const leaves = ${JSON.stringify(root + leaf)};\n`); console.log('silhouette KB', ((limb.length + leaf.length) / 1024).toFixed(1));
}
