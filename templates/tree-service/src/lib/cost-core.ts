export type Range = [number, number];
export interface Ask { job: 'remove' | 'prune' | 'stump'; height: string; count: number; access: string; near: string; stump: boolean; inches: number }
const usd = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
/** Returns null when a range would mislead: the tree touches a building or stands near power lines. */
export function range(a: Ask, c: any): Range | null {
  if (a.near === 'touching' || a.near === 'lines') return null;
  const { small, wide, each, from, to } = c.stump, t = Math.min(1, Math.max(0, (a.inches - from) / (to - from))), extra = a.count - 1;
  const inch: Range = [small[0] + (wide[0] - small[0]) * t + each[0] * extra, small[1] + (wide[1] - small[1]) * t + each[1] * extra];
  const more = 1 + extra * c.extraTree, x = c.access.find((o: any) => o.id === a.access)?.x ?? 1, y = a.near === 'open' ? 1 : c.target;
  let [lo, hi] = inch;
  if (a.job !== 'stump') { const b = c.heights.find((h: any) => h.id === a.height)[a.job]; lo = b[0] * x * more; hi = b[1] * x * y * more; if (a.job === 'remove' && a.stump) { lo += inch[0]; hi += inch[1]; } }
  const r = (n: number) => Math.max(c.minimumJob, Math.round(n / c.roundTo) * c.roundTo); return [r(lo), r(hi)];
}
export const show = (r: Range) => `${usd(r[0])} to ${usd(r[1])}`;
