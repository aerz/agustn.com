export type Tech =
  'Next.js' | 'Node.js' | 'React' | 'Swift' | 'Tailwind CSS' | 'TypeScript';

export type Project = {
  slug: string;
  title: string;
  url: string;
  description: string;
  overview: string;
  stack: Tech[];
};

export const projects: Project[] = [
  {
    slug: 'octarine-raycast',
    title: 'Octarine Raycast',
    url: 'https://github.com/aerz/octarine-raycast',
    description:
      'A Raycast extension to find your Octarine notes, a local-first markdown space for personal notes.',
    overview:
      'A Raycast extension for searching and opening notes from Octarine, a local-first markdown space for your personal notes. Everything stays on your machine, and any note is a few keystrokes away.',
    stack: ['TypeScript', 'React', 'Node.js'],
  },
  {
    slug: 'kaygan-app',
    title: 'Kaygan.app',
    url: 'https://github.com/aerz/Kaygan.app',
    description:
      'A tiny utility that brings drag-to-scroll to any mouse on macOS.',
    overview:
      'A tiny macOS utility that brings drag-to-scroll to any mouse. Hold a button and drag to pan through any window, giving every mouse the feel of a trackpad.',
    stack: ['Swift'],
  },
  {
    slug: 'inula-botanicals',
    title: 'Inula Botanicals',
    url: 'https://github.com/aerz/inula-botanicals',
    description: 'A fictional ecommerce for a natural cosmetics brand.',
    overview:
      'A fictional ecommerce built around a natural cosmetics brand. A design exercise exploring a calm, editorial shopping experience, from browsing products to checkout.',
    stack: ['TypeScript', 'Next.js', 'Tailwind CSS'],
  },
];
