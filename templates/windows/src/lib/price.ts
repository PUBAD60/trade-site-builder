import { estimate, usd } from '@core/lib/estimate';
import type { EstimatorConfig } from '@core/lib/config';
export { usd };
export type Mix = Record<string, number>;
/** Adds up a mix of styles, rounds the total once, then applies the minimum charge. Bay, bow and entry are never priced here. */
export function priceMix(cfg: EstimatorConfig, minimum: number, qty: Mix, picks: Record<string, string>) {
  let low = 0, high = 0, count = 0;
  for (const j of cfg.jobs) { const n = qty[j.id] || 0; if (!n) continue; const r = estimate({ ...cfg, roundTo: 1 }, j.id, n, picks); low += r.low; high += r.high; count += n; }
  const near = (n: number) => Math.round(n / cfg.roundTo) * cfg.roundTo; low = near(low); high = near(high);
  const hitMinimum = count > 0 && low < minimum;
  return { count, hitMinimum, low: count ? Math.max(low, minimum) : 0, high: count ? Math.max(high, minimum) : 0 };
}
export const range = (r: { low: number; high: number }) => (r.low === r.high ? `about ${usd(r.low)}` : `${usd(r.low)} to ${usd(r.high)}`);
/** The estimator row that prices a sash style. */
export const jobFor = (style: string) => (style === 'casement' || style === 'awning' ? 'casement-awning' : style);
