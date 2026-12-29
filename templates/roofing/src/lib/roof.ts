import type { SiteConfig } from '../../../../core/lib/config';
export interface Picks { sqft: number; stories: string; garage: string; pitch: string; material: string; layers: string }
/** Planning range for a planned replacement. All numbers come from site.config extra.estimator. */
export function roofRange(e: any, p: Picks) {
  const by = (list: any[], v: string) => list.find((o) => o.value === v) ?? list[0];
  const st = by(e.stories, p.stories), m = by(e.materials, p.material), extra = by(e.layers, p.layers).extra;
  const footprint = p.sqft / st.divide + by(e.garage, p.garage).sqft;
  const squares = (footprint * by(e.pitch, p.pitch).factor * e.waste) / 100;
  const r = (n: number) => Math.round(n / e.roundTo) * e.roundTo;
  return { squares: Math.round(squares), low: r(squares * (m.low + extra * e.tearoff.low) * st.factor), high: r(squares * (m.high + extra * e.tearoff.high) * st.factor) };
}
export const sizeBand = (sqft: number) => (sqft < 1500 ? 's' : sqft <= 2500 ? 'm' : sqft <= 3500 ? 'l' : 'xl');
export const usd = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n % 1 ? 2 : 0, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
export const quoteTotal = (s: SiteConfig) => s.extra!.sampleQuote.lines.reduce((t: number, l: any) => t + l.qty * l.rate, 0);
export const fill = (s: SiteConfig, t: string) => t.replaceAll('{name}', s.brand.name).replaceAll('{city}', s.contact.city);
