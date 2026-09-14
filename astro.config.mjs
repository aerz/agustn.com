// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://agustn.com',
  integrations: [mdx()],

  fonts: [
    {
      name: 'Geist',
      cssVariable: '--font-geist',
      provider: fontProviders.fontsource(),
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
    {
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono',
      provider: fontProviders.fontsource(),
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin', 'symbols2'],
      fallbacks: ['monospace'],
    },
  ],

  vite: {
    css: {
      lightningcss: {
        drafts: {
          // Enables :target-current for the native table-of-contents scroll-spy.
          scrollNavigationControls: true,
        },
      },
    },
    plugins: [tailwindcss()],
  },
});
