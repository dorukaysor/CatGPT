// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // GitHub Pages URL (if using a custom domain, update `site` and remove `base`)
  site: 'https://dorukaysor.github.io',
  base: '/CatGPT',

  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Space Grotesk',
      cssVariable: '--font-def-display',
    },
    {
      provider: fontProviders.google(),
      name: 'Plus Jakarta Sans',
      cssVariable: '--font-def-sans',
    },
    {
      provider: fontProviders.google(),
      name: 'Newsreader',
      cssVariable: '--font-def-serif',
    },
    {
      provider: fontProviders.google(),
      name: 'JetBrains Mono',
      cssVariable: '--font-def-mono',
    },
  ],

  integrations: [react()],

  vite: {
    plugins: [tailwindcss()],
  },
});
