import site from '../../site.config';
const words: Record<string, string> = { name: site.brand.name, city: site.contact.city, region: site.contact.region, phone: site.contact.phone, wdo: site.extra!.local.wdo, batSeason: site.extra!.local.batSeason };
/** Fills {name}, {city}, {region}, {phone} and the local facts into content copy. */
export const t = (s: string) => s.replace(/\{(\w+)\}/g, (_, k) => words[k] ?? '');
export const tel = `tel:${site.contact.tel}`;
export const service = (slug: string) => site.services.find((s) => s.slug === slug)!;
export const quoteFor = (o: Record<string, string>) => `/quote/?${new URLSearchParams(o)}`;
