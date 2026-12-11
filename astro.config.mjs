// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Canonical and sitemap URLs are built from this value: update it once the Vercel domain is known.
const site = process.env.SITE_URL ?? 'https://turbo-transport.vercel.app';

export default defineConfig({
  site,
  output: 'static',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
