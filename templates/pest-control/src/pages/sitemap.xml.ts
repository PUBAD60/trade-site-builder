import site from '../../site.config';
import { pests } from '../../content/pests';
import { projects } from '../../content/projects';
export const GET = () => {
  const paths = ['/', '/find/', '/pests/', ...pests.map((p) => `/pests/${p.slug}/`), '/services/', ...site.services.map((s) => `/services/${s.slug}/`), '/plans/', '/guarantee/', '/prepare/', '/urgent/', '/our-work/', ...projects.map((p) => `/our-work/${p.slug}/`), '/areas/', ...site.areas.map((a) => `/areas/${a.slug}/`), '/about/', '/reviews/', '/faq/', '/quote/', '/privacy/', '/terms/'];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${new URL(p, site.url).href}</loc></url>`).join('\n')}\n</urlset>\n`, { headers: { 'content-type': 'application/xml' } });
};
