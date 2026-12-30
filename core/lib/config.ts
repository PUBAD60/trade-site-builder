/** One file per client drives the whole site: templates/<trade>/site.config.ts */
export interface Colors {
  bg: string; surface: string; ink: string; muted: string; line: string;
  /** Main button colour. Text on it is chosen automatically. */
  primary: string;
  /** Small highlights only. */
  accent: string;
  /** Background of dark sections. */
  dark: string;
}
export interface FontPick { name: string; weights: (string | number)[]; styles?: ('normal' | 'italic')[]; fallbacks?: string[] }
export interface Stop { title: string; body: string; call?: { label: string; tel: string } }
export interface Option { value: string; label: string; hint?: string; image?: string; icon?: string; stop?: Stop }
export interface Step {
  id: string;
  question: string;
  hint?: string;
  type: 'choice' | 'multi' | 'text' | 'longtext' | 'zip' | 'photo' | 'contact';
  options?: Option[];
  optional?: boolean;
  /** Show only when an earlier answer matches: { job: ['leak','drain'] } */
  showIf?: Record<string, string[]>;
}
export interface QuoteConfig {
  /** POST target. Empty = demo mode: nothing is sent and the visitor is told so. */
  endpoint: string;
  submitLabel: string;
  success: { title: string; body: string };
  /** Shown beside a separate, unticked box. Have the client's lawyer check it. */
  smsConsent?: string;
  steps: Step[];
}
export interface EstimateJob { id: string; label: string; low: number; high: number; unit?: { label: string; min: number; max: number; start: number; step?: number; perLow: number; perHigh: number }; note?: string }
export interface EstimateFactor { id: string; label: string; options: { value: string; label: string; multiply?: number; add?: number }[] }
export interface EstimatorConfig { jobs: EstimateJob[]; factors: EstimateFactor[]; roundTo: number; disclaimer: string }
export interface Service { slug: string; name: string; short: string; price?: string; image?: string; [k: string]: unknown }
export interface Area { slug: string; name: string; zips: string[]; note?: string }
export interface Review { name: string; place?: string; text: string; rating: number; source?: string; url?: string; job?: string }
export interface SiteConfig {
  /** true = sample business: noindex plus a footer notice. Set false only when every fact is the client's own. */
  demo: boolean;
  url: string;
  trade: string;
  /** schema.org type, e.g. Plumber, Electrician, HVACBusiness, RoofingContractor, HomeAndConstructionBusiness */
  schemaType: string;
  brand: { name: string; short?: string; logo?: string; logoOnDark?: string; favicon?: string; /** Show the name beside a logo too small to read. */ withName?: boolean };
  contact: { phone: string; tel: string; email: string; street?: string; city: string; region: string; postal?: string; hours: { days: string; time: string }[]; emergency?: string };
  /** Leave a value empty and the site hides it. Never invent one. */
  trust: { licences?: { label: string; number: string }[]; insurer?: string; warranty?: string; memberships?: string[]; /** Client names with permission to show them. Give each a logo file, or a simple mark. */ clients?: { name: string; logo?: string; mark?: string }[]; /** Real figures only. Leave any of them out and it hides. */ proof?: { rating?: number; count?: number; source?: string; since?: number; jobs?: number; jobsLabel?: string } };
  theme: { colors: Colors; fonts: { display: FontPick; body: FontPick }; radius: { sm: string; md: string; lg: string; /** Buttons. Leave out to use sm; '999px' makes pills. */ button?: string } };
  nav: { label: string; href: string }[];
  cta: { label: string; href: string };
  services: Service[];
  areas: Area[];
  reviews: Review[];
  faq: { q: string; a: string }[];
  quote: QuoteConfig;
  estimator?: EstimatorConfig;
  extra?: Record<string, any>;
}

const ch = (h: string) => { const s = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255); };
const lum = (h: string) => { const [r, g, b] = ch(h).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
/** Best readable text colour on a background. */
export const onColor = (bg: string, dark = '#101010', light = '#ffffff') => (contrast(bg, light) >= contrast(bg, dark) ? light : dark);

/** The same colour while the mouse is on a button: a step away from its text colour, so the words only get easier to read. Near-black goes a step lighter. */
const shade = (h: string) => { const dark = lum(h) < 0.03, up = dark || onColor(h) !== '#ffffff', t = up ? 1 : 0, by = dark ? 0.2 : 0.16; return `#${ch(h).map((v) => Math.round((v + (t - v) * by) * 255).toString(16).padStart(2, '0')).join('')}`; };

export function defineSite(c: SiteConfig): SiteConfig {
  const k = c.theme.colors;
  const errors: string[] = [];
  for (const [n, v] of Object.entries(k)) if (!/^#[0-9a-f]{6}$/i.test(v)) errors.push(`theme.colors.${n} must be a 6-digit hex, got "${v}"`);
  if (!errors.length) {
    const need = (label: string, a: string, b: string, min: number) => { const r = contrast(a, b); if (r < min) errors.push(`${label} contrast is ${r.toFixed(2)}, needs ${min}`); };
    need('ink on bg', k.ink, k.bg, 7); need('ink on surface', k.ink, k.surface, 7);
    need('muted on bg', k.muted, k.bg, 4.5); need('muted on surface', k.muted, k.surface, 4.5);
    need('text on primary', onColor(k.primary), k.primary, 4.5); need('text on dark', onColor(k.dark), k.dark, 7);
    need('primary button against bg', k.primary, k.bg, 3);
  }
  const ids = new Set(c.quote.steps.map((s) => s.id));
  for (const s of c.quote.steps) for (const dep of Object.keys(s.showIf ?? {})) if (!ids.has(dep)) errors.push(`quote step "${s.id}" depends on unknown step "${dep}"`);
  if (!/^\+?\d{7,15}$/.test(c.contact.tel)) errors.push('contact.tel must be digits, e.g. +15125550100');
  if (errors.length) throw new Error(`site.config problems:\n- ${errors.join('\n- ')}`);
  return c;
}

export function themeCss(c: SiteConfig): string {
  const k = c.theme.colors, r = c.theme.radius;
  const vars: Record<string, string> = {
    '--bg': k.bg, '--surface': k.surface, '--ink': k.ink, '--muted': k.muted, '--line': k.line,
    '--primary': k.primary, '--on-primary': onColor(k.primary), '--primary-hover': shade(k.primary), '--accent': k.accent, '--on-accent': onColor(k.accent),
    '--dark': k.dark, '--on-dark': onColor(k.dark), '--r-sm': r.sm, '--r-md': r.md, '--r-lg': r.lg, '--r-btn': r.button ?? r.sm,
  };
  return `:root{${Object.entries(vars).map(([a, b]) => `${a}:${b}`).join(';')}}`;
}
