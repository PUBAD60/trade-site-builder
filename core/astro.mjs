import { defineConfig, fontProviders } from 'astro/config';
import { fileURLToPath } from 'node:url';
const core = fileURLToPath(new URL('.', import.meta.url));
/** Shared build setup. Fonts named in site.config are downloaded and self-hosted at build time. */
export function siteBuild(site) {
  const font = (f, cssVariable) => ({ provider: fontProviders.google(), name: f.name, cssVariable, weights: f.weights, styles: f.styles ?? ['normal'], subsets: ['latin'], fallbacks: f.fallbacks ?? ['system-ui', 'sans-serif'], display: 'swap' });
  return defineConfig({
    site: site.url, output: 'static', trailingSlash: 'always',
    build: { inlineStylesheets: 'auto' },
    devToolbar: { enabled: false },
    fonts: [font(site.theme.fonts.display, '--font-display'), font(site.theme.fonts.body, '--font-body')],
    vite: { resolve: { alias: { '@core': core } } },
  });
}
