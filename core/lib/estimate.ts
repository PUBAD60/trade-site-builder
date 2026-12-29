import type { EstimatorConfig } from './config';
/** (low..high + units x per-unit) x every multiplier + every add-on, then rounded. */
export function estimate(cfg: EstimatorConfig, jobId: string, units: number, picks: Record<string, string | string[]>) {
  const job = cfg.jobs.find((j) => j.id === jobId);
  if (!job) throw new Error(`Unknown job "${jobId}"`);
  let low = job.low + (job.unit ? units * job.unit.perLow : 0);
  let high = job.high + (job.unit ? units * job.unit.perHigh : 0);
  let add = 0;
  for (const f of cfg.factors) for (const v of [picks[f.id] ?? []].flat()) {
    const o = f.options.find((x) => x.value === v); if (!o) continue;
    low *= o.multiply ?? 1; high *= o.multiply ?? 1; add += o.add ?? 0;
  }
  const r = (n: number) => Math.round(n / cfg.roundTo) * cfg.roundTo;
  return { low: r(low + add), high: r(high + add) };
}
export const usd = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
