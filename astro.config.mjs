// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// GitHub Pages serves the project under /<repo>/, so every internal URL must go through BASE_URL.
const site = process.env.SITE_URL ?? 'https://valencesama47.github.io';
const base = process.env.BASE_PATH ?? '/Technical-Test';

export default defineConfig({
  site,
  base,
  // One URL per page: without this the sitemap lists both /Technical-Test and /Technical-Test/.
  trailingSlash: 'always',
  output: 'static',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
