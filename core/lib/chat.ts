import { contrast, onColor, type SiteConfig } from './config.ts';

/** A question the chat can answer. Write it in the site's content/chat.ts.
 *  words   what people type. "panel" also matches "panels"; "leak*" matches anything starting with leak;
 *          "smell+gas" needs both, in any order; "not cooling" is matched as a phrase.
 *  answer  text. {brand} {phone} {city} {hours} {emergency} are filled in from site.config.
 *  faq     instead of answer: the start of a question in site.faq. The answer is reused, so it is written once.
 *          If that question is no longer in site.faq, the topic is left out.
 *  link    a page on this site. job: a quote form choice, checked at build time. */
export type ChatTopic = { words: string[]; answer?: string; faq?: string; link?: { label: string; href: string }; job?: string };
/** Checked before anything else. call911 shows a 911 button first (on unless false). phone adds another number.
 *  not: phrases that mean it is an ordinary question ("install smoke detectors"). business: false hides the site's own number. */
export type ChatUrgent = { words: string[]; not?: string[]; answer: string; link?: { label: string; href: string }; call911?: boolean; phone?: { label: string; tel: string }; business?: boolean };
export type ChatConfig = {
  /** Header mark. Defaults to the site favicon, or the first letter of the name on the main colour. */
  logo?: string;
  /** Quote choices to offer. Defaults to every option of the quote form's job step. */
  jobs?: { value: string; label: string }[];
  /** id of the quote form step that holds those choices. Default "job". */
  step?: string;
  /** Extra quick replies, written as questions the topics can answer. */
  quick?: string[];
  /** true only when the business says it takes texts on its main number. */
  text?: boolean;
  /** Folder of the service pages, if it is not /services/. A function gets the service. */
  serviceHref?: (s: any) => string;
  topics: ChatTopic[];
  urgent?: ChatUrgent | ChatUrgent[];
};

export const siteIcon = (site: SiteConfig) => site.brand.favicon ?? `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="${site.theme.colors.primary}"/><text x="16" y="23" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="20" fill="${onColor(site.theme.colors.primary)}">${site.brand.name[0]}</text></svg>`)}`;

/** Button colour that can be seen on the dark pill: the main colour, or the accent when the main colour is nearly as dark. */
export function pillColors(site: SiteConfig) {
  const k = site.theme.colors, go = contrast(k.primary, k.dark) >= 2 ? k.primary : contrast(k.accent, k.dark) >= 3 ? k.accent : '#ffffff';
  return { go, onGo: onColor(go), dark: k.dark, onDark: onColor(k.dark) };
}

/** Everything the chat script needs, as plain data. Throws on a quote choice that does not exist. */
export function chatData(site: SiteConfig) {
  const cfg: ChatConfig = site.extra?.chat ?? { topics: [] }, c = site.contact, x = site.extra ?? {};
  const step = site.quote.steps.find((s) => s.id === (cfg.step ?? 'job')), options = step?.options ?? [];
  const known = (v?: string) => !!v && options.some((o) => o.value === v);
  const hours = c.hours.map((h) => `${h.days}: ${h.time}`).join('. ');
  const vars: Record<string, string> = { brand: site.brand.name, phone: c.phone, city: c.city, hours, emergency: c.emergency ?? '' };
  const fill = (t: string) => t.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m).replace(/ {2,}/g, ' ').trim();
  const end = (t: string) => (/[.!?]$/.test(t) ? t : `${t}.`);
  const topics = cfg.topics.flatMap((t) => {
    if (t.job && !known(t.job)) throw new Error(`content/chat.ts: "${t.job}" is not a choice in the quote step "${cfg.step ?? 'job'}"`);
    const answer = t.answer ?? site.faq.find((f) => f.q.startsWith(t.faq ?? '\0'))?.a;
    return answer ? [{ words: t.words, answer: fill(answer), link: t.link, job: t.job }] : [];
  });
  const lic = (site.trust.licences ?? []).filter((l) => l.number).map((l) => `${l.label} ${l.number}`);
  return {
    brand: site.brand.name, phone: c.phone, tel: c.tel, text: !!cfg.text, cta: site.cta.label, key: step?.id ?? '',
    address: c.street ? `${c.street}, ${c.city}, ${c.region}${c.postal ? ` ${c.postal}` : ''}` : '', city: c.city, hours: hours && end(hours), emergency: c.emergency ? end(c.emergency) : '',
    licence: lic.map(end).join(' '), insurer: site.trust.insurer ? `Insured by ${end(site.trust.insurer)}` : '', warranty: site.trust.warranty ? end(site.trust.warranty) : '',
    jobs: cfg.jobs ?? options.map((o) => ({ value: o.value, label: o.label })), quick: cfg.quick ?? [], topics,
    urgent: (cfg.urgent ? [cfg.urgent].flat() : []).map((u) => ({ ...u, answer: fill(u.answer), call911: u.call911 !== false })),
    uk: site.contact.tel.startsWith('+44'), areas: site.areas.map((a) => ({ name: a.name, zips: a.zips, note: a.note ?? '' })), faq: site.faq.map((f) => ({ q: f.q, a: f.a })),
    services: site.services.map((s: any) => ({ name: s.name, short: s.short, href: cfg.serviceHref ? cfg.serviceHref(s) : `/services/${s.slug}/`, job: known(s.job) ? s.job : '' })),
    proof: site.trust.proof ? { rating: site.trust.proof.rating, source: site.trust.proof.source } : null, google: typeof x.google === 'string' ? x.google : '', demo: !!site.demo,
  };
}
