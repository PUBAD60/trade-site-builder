/** Draws the breaker panel as SVG and sorts the answers into three results. Used on the server for the first paint and in the browser after that. */
export interface Load { value: string; label: string; tag: string; weight: number; breaker: number; replaces?: string; on?: boolean }
export interface PlannerCfg {
  limits: { fits: number; check: number };
  mains: { value: string; label: string; amps: number; spaces: number }[];
  sizes: { value: string; label: string; weight: number; circuits: number }[];
  circuits: [string, number][]; existing: Load[]; additions: Load[];
  results: Record<string, { title: string; body: string }>;
  unsureNote: string; replaceNote: string; heatNote: string; spaceNote: string; disclaimer: string;
}
export interface Picks { main: string; size: string; existing: string[]; add: string[] }

export function judge(c: PlannerCfg, p: Picks) {
  const main = c.mains.find((m) => m.value === p.main)!, size = c.sizes.find((s) => s.value === p.size)!;
  const adds = c.additions.filter((a) => p.add.includes(a.value));
  const gone = adds.map((a) => a.replaces);
  const kept = c.existing.filter((e) => p.existing.includes(e.value) && !gone.includes(e.value));
  const ratio = (size.weight + [...kept, ...adds].reduce((n, l) => n + l.weight, 0)) / main.amps;
  const used = size.circuits + (kept.length + adds.length) * 2;
  let state = !adds.length ? 'none' : ratio <= c.limits.fits ? 'fits' : ratio <= c.limits.check ? 'check' : 'upgrade';
  if (state === 'fits' && p.main === 'unsure') state = 'check';
  const short = used > main.spaces;
  if (state === 'fits' && short) state = 'check';
  return { state, short: short && adds.length > 0, main, size, kept, adds };
}

const W = 440, ROW = 27, TOP = 104, X = [122, 224], BW = 94;
export function drawPanel(c: PlannerCfg, p: Picks): string {
  const { main, size, kept, adds } = judge(c, p), rows = Math.max(...c.mains.map((m) => m.spaces)) / 2, H = TOP + rows * ROW + 34;
  // Two-pole breakers first, down both sides, then the small circuits, then the new ones.
  const cells: { side: number; row: number; h: number; amp: number; tag: string; kind: 'big' | 'small' | 'new' }[] = [], next = [0, 0], max = main.spaces / 2;
  const put = (h: number, amp: number, tag: string, kind: 'big' | 'small' | 'new') => { const side = next[0] <= next[1] ? 0 : 1; cells.push({ side, row: next[side], h, amp, tag, kind }); next[side] += h; };
  kept.forEach((l) => put(2, l.breaker, l.tag, 'big'));
  c.circuits.slice(0, size.circuits).forEach(([n, amps]) => put(1, amps, n, 'small'));
  adds.forEach((l) => put(2, l.breaker, l.tag, 'new'));
  const t = (x: number, y: number, s: string, o = '') => `<text x="${x}" y="${y}" ${o}>${s}</text>`;
  let s = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" style="fill:color-mix(in srgb,var(--ink) 13%,var(--bg));stroke:var(--edge)" stroke-width="1.5"/><rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="8" style="fill:color-mix(in srgb,var(--ink) 4%,var(--bg));stroke:color-mix(in srgb,var(--ink) 26%,var(--bg))"/>`;
  s += [[27, 27], [W - 27, 27], [27, H - 27], [W - 27, H - 27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" style="fill:color-mix(in srgb,var(--ink) 26%,var(--bg))"/>`).join('');
  s += `<rect x="${X[0]}" y="30" width="${X[1] + BW - X[0]}" height="56" rx="4" style="fill:var(--dark)"/><rect x="196" y="38" width="48" height="40" rx="3" style="fill:var(--on-dark)"/>${t(220, 64, p.main === 'unsure' ? '?' : String(main.amps), 'text-anchor="middle" class="pn-m" style="fill:var(--dark)"')}${t(112, 64, 'Main', 'text-anchor="end" class="pn-t" style="font-weight:600"')}`;
  for (const side of [0, 1]) for (let r = 0; r < rows; r++) {
    if (r >= max) continue;
    s += `<rect x="${X[side]}" y="${TOP + r * ROW}" width="${BW}" height="${ROW - 3}" rx="2.5" style="fill:color-mix(in srgb,var(--ink) 9%,var(--bg));stroke:color-mix(in srgb,var(--ink) 24%,var(--bg))"/>`;
  }
  for (const b of cells) {
    if (b.row + b.h > max) { if (b.kind !== 'new') continue; }
    const over = b.row + b.h > max, y = TOP + Math.min(b.row, rows - b.h) * ROW, h = b.h * ROW - 3, x = X[b.side], hx = b.side ? x + 8 : x + BW - 42, mid = y + h / 2;
    const body = b.kind === 'new' ? 'var(--primary)' : b.kind === 'big' ? 'var(--dark)' : 'color-mix(in srgb,var(--ink) 62%,var(--bg))';
    const lx = b.side ? x + BW + 9 : x - 9, anchor = b.side ? 'start' : 'end';
    s += `<g${b.kind === 'new' ? ` class="pl-in" style="--from:${b.side ? 14 : -14}px"` : ''}>` + (over
      ? `<rect x="${x + 1}" y="${y + 1}" width="${BW - 2}" height="${h - 2}" rx="3" fill="none" stroke-dasharray="5 4" stroke-width="2" style="stroke:var(--primary)"/>${t(x + BW / 2, mid + 5, 'No space', 'text-anchor="middle" class="pn-t" style="font-weight:600"')}`
      : `<rect x="${x}" y="${y}" width="${BW}" height="${h}" rx="3" style="fill:${body}"/><rect x="${hx}" y="${mid - (b.h === 2 ? 15 : 8)}" width="34" height="${b.h === 2 ? 30 : 16}" rx="2.5" style="fill:${b.kind === 'new' ? 'var(--on-primary)' : 'var(--on-dark)'}"/>${t(hx + 17, mid + (b.h === 2 ? 5.5 : 4.5), String(b.amp), `text-anchor="middle" class="${b.h === 2 ? 'pn-n' : 'pn-s'}" style="fill:${b.kind === 'new' ? 'var(--primary)' : 'var(--dark)'}"`)}`)
      + t(lx, mid + 5, b.tag, `text-anchor="${anchor}" class="pn-t"${b.kind === 'small' ? '' : ' style="font-weight:600"'}`) + '</g>';
  }
  const words = [...kept, ...adds].map((l) => l.label.toLowerCase()).join(', ');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Drawing of a breaker panel with ${p.main === 'unsure' ? 'an unknown' : `a ${main.amps} amp`} main breaker${words ? `, showing ${words}` : ''}."><style>.pn-t{font:15px var(--font-body);fill:var(--ink)}.pn-m{font:500 20px var(--font-mono)}.pn-n{font:500 16px var(--font-mono)}.pn-s{font:500 13px var(--font-mono)}</style>${s}</svg>`;
}

/** Lower case for the middle of a sentence, but EV and AC stay as they are. */
export const low = (s: string) => s.split(' ').map((w) => (/^[A-Z]{2,}$/.test(w) ? w : w.toLowerCase())).join(' ');
export function swaps(c: PlannerCfg, p: Picks) {
  return c.additions.filter((a) => p.add.includes(a.value)).flatMap((a) => { const old = c.existing.find((e) => e.value === a.replaces && p.existing.includes(e.value)); return old ? [{ add: a, old }] : []; });
}
export function summary(c: PlannerCfg, p: Picks): string {
  const { state, main, size, adds } = judge(c, p), l = (a: Load[]) => a.map((x) => low(x.label)).join(', ') || 'none', sw = swaps(c, p);
  return `Panel planner: main breaker ${p.main === 'unsure' ? 'not known' : `${main.amps} amps`}. Home ${size.label.toLowerCase()}${size.label.includes('sq') ? '' : ' sq ft'}. Has: ${l(c.existing.filter((e) => p.existing.includes(e.value)))}. Wants to add: ${l(adds)}.${sw.map((s) => ` Assumes the ${low(s.add.label)} replaces the ${low(s.old.label)}.`).join('')} Guide result: ${c.results[state].title.toLowerCase()}.`;
}
