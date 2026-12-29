import { fontProviders } from 'astro/config';
import { siteBuild } from '../../core/astro.mjs';
import site from './site.config.ts';
const base = siteBuild(site);
// Third font: the numbers on the breakers and in price tables.
const m = site.extra.monoFont;
export default {
  ...base,
  fonts: [...base.fonts, { provider: fontProviders.google(), name: m.name, cssVariable: '--font-mono', weights: m.weights, styles: ['normal'], subsets: ['latin'], fallbacks: ['ui-monospace', 'monospace'], display: 'swap' }],
};
