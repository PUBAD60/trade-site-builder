import site from '../../site.config';
export const GET = () => new Response(site.demo ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nDisallow: /thank-you/\n\nSitemap: ${site.url}/sitemap.xml\n`, { headers: { 'content-type': 'text/plain' } });
