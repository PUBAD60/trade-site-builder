import site from '../../site.config.ts';
import manifest from '../photos.manifest.json';
export { site };
export const x = site.extra as Record<string, any>;
export const photos = manifest as Record<string, any>;
export const tel = `tel:${site.contact.tel}`;
export const { name } = site.brand;
export const { city, region, phone } = site.contact;
export const service = (slug: string) => site.services.find((s) => s.slug === slug)!;
export const licence = (site.trust.licences ?? []).filter((l) => l.number);
/** The site with the extra ZIP codes added, for the coverage check only. */
export const covered = { ...site, areas: [...site.areas, { slug: '', name: site.contact.city, zips: x.moreZips as string[] }] } as typeof site;
