import site from '../../site.config';
import { services, projects } from '../lib';
export const GET = () => {
  const p = ['/', '/services/', ...services.map((s) => `/services/${s.slug}/`), '/design-your-yard/', '/pricing/', '/our-work/', ...projects.map((x) => `/our-work/${x.slug}/`), '/areas/', ...site.areas.map((a) => `/areas/${a.slug}/`), '/about/', '/reviews/', '/faq/', '/quote/', '/privacy/', '/terms/'];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${p.map((u) => `<url><loc>${new URL(u, site.url)}</loc></url>`).join('')}</urlset>`, { headers: { 'content-type': 'application/xml' } });
};
