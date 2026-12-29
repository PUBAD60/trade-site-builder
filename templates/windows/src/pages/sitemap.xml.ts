import site from '../../site.config';
const fixed = ['/', '/windows/', '/doors/', '/design/', '/prices/', '/repair-or-replace/', '/insert-or-full-frame/', '/how-it-works/', '/warranty/', '/our-work/', '/service-areas/', '/about/', '/reviews/', '/faq/', '/quote/', '/privacy/', '/terms/'];
export const GET = () => {
  const all = [...fixed, ...site.services.map((s) => `/${s.group}/${s.slug}/`), ...site.extra!.projects.map((p: any) => `/our-work/${p.slug}/`), ...site.areas.map((a) => `/service-areas/${a.slug}/`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${all.map((u) => `<url><loc>${site.url}${u}</loc></url>`).join('')}</urlset>`, { headers: { 'content-type': 'application/xml' } });
};
