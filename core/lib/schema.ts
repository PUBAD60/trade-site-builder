import type { SiteConfig } from './config';
/** Business schema. No star ratings: Google ignores self-hosted ones for local businesses. */
export function businessSchema(c: SiteConfig) {
  const a = c.contact;
  return {
    '@context': 'https://schema.org', '@type': c.schemaType, '@id': `${c.url}/#business`, name: c.brand.name, url: c.url,
    telephone: a.tel, email: a.email,
    address: { '@type': 'PostalAddress', ...(a.street && { streetAddress: a.street }), addressLocality: a.city, addressRegion: a.region, ...(a.postal && { postalCode: a.postal }), addressCountry: 'US' },
    areaServed: c.areas.map((x) => ({ '@type': 'City', name: x.name })),
  };
}
export const serviceSchema = (c: SiteConfig, name: string, description: string) => ({ '@context': 'https://schema.org', '@type': 'Service', name, description, provider: { '@id': `${c.url}/#business` }, areaServed: c.areas.map((x) => x.name) });
export const crumbs = (c: SiteConfig, items: [string, string][]) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: new URL(href, c.url).href })) });
