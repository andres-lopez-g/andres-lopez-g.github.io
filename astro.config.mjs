import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Sitio de usuario de GitHub Pages: la raíz es el dominio, no un subdirectorio.
export default defineConfig({
  site: 'https://andres-lopez-g.github.io',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'directory'
  },
  integrations: [sitemap()],
  compressHTML: true
});
