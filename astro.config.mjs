// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://agustn.com',
  // Prerendered pages are emitted as directories; canonical URLs keep a trailing slash
  build: {
    format: 'directory',
  },
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        const { pathname } = new URL(page);

        return (
          pathname !== '/404/' &&
          pathname !== '/404' &&
          pathname !== '/404.html' &&
          pathname !== '/rss.xml'
        );
      },
    }),
  ],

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
          // Enables :target-current for the native table-of-contents scroll-spy
          scrollNavigationControls: true,
        },
      },
    },
    plugins: [tailwindcss()],
  },
});
