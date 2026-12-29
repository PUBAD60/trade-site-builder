import site from '../../site.config';
import { projects } from '../content/projects';
const pages = ['', 'services', ...site.services.map((s) => `services/${s.slug}`), 'emergency', 'new-system', 'repair-or-replace', 'pricing', 'maintenance-plan', 'financing', 'work', ...projects.map((p) => `work/${p.slug}`), 'areas', ...site.areas.map((a) => `areas/${a.slug}`), 'about', 'reviews', 'faq', 'contact', 'quote', 'privacy', 'terms', 'sms-terms'];
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${site.url}/${p ? `${p}/` : ''}</loc></url>`).join('\n')}\n</urlset>\n`, { headers: { 'content-type': 'application/xml' } });
