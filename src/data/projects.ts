import type { ImageMetadata } from 'astro';
import octarineSearchPreview from '@assets/projects/octarine-raycast/search-notes-preview.png';
import octarineSearchNotes from '@assets/projects/octarine-raycast/search-notes-results.png';
import octarineAttachments from '@assets/projects/octarine-raycast/search-attachments-grid.png';
import kayganScrolling from '@assets/projects/kaygan/scrolling.jpeg';
import kayganNavigation from '@assets/projects/kaygan/navigation.jpeg';
import kayganIcon from '@assets/projects/kaygan/icon.png';

export type Tech =
  'Next.js' | 'Node.js' | 'React' | 'Swift' | 'Tailwind CSS' | 'TypeScript';

export type ProjectImage = {
  original: ImageMetadata;
  alt: string;
  fit?: 'cover' | 'contain';
};

export type Project = {
  slug: string;
  title: string;
  url: string;
  description: string;
  stack: Tech[];
  about?: string;
  images: ProjectImage[];
  platform?: string;
  license?: string;
};

export const OTHER_PROJECTS: Pick<Project, 'title' | 'url' | 'description'>[] =
  [
    {
      title: 'nix',
      url: 'https://github.com/aerz/nix',
      description:
        'Declarative Nix configurations to keep all my systems reproducible.',
    },
    {
      title: '.doom.d',
      url: 'https://github.com/aerz/.doom.d',
      description: 'My personal Emacs configuration.',
    },
    {
      title: 'PKGBUILDs',
      url: 'https://github.com/aerz/PKGBUILDs',
      description: 'My contributions to the Arch User Repository.',
    },
  ];

export const PROJECTS: Project[] = [
  {
    slug: 'octarine-raycast',
    title: 'Octarine Raycast',
    url: 'https://github.com/aerz/octarine-raycast',
    description: 'Search Octarine notes and attachments from Raycast.',
    stack: ['TypeScript', 'React', 'Node.js'],
    about:
      'Octarine is my favorite note-taking app, and Raycast is my default launcher on macOS. There was no extension connecting the two yet, so I built one to make finding a note as quick as launching an app. The extension brings notes and attachments from every workspace into the launcher’s familiar search interface.',
    images: [
      {
        original: octarineSearchPreview,
        alt: 'Search Notes in Raycast with a selected note preview beside results grouped by Octarine workspace',
      },
      {
        original: octarineAttachments,
        alt: 'Search Attachments in Raycast with image previews and a file extension filter',
      },
      {
        original: octarineSearchNotes,
        alt: 'Search Notes in Raycast with results and pinned notes grouped by Octarine workspace',
      },
    ],
    platform: 'Raycast for macOS',
  },
  {
    slug: 'kaygan',
    title: 'Kaygan',
    url: 'https://github.com/aerz/Kaygan.app',
    description: 'A macOS app for a smoother, more natural mouse experience.',
    stack: ['Swift'],
    about:
      'I wanted more control over how a regular mouse behaves on macOS. The tools I found were often broader than I needed, received little maintenance, or felt closer to scripts than complete apps. I built Kaygan as a focused alternative.',
    images: [
      {
        original: kayganScrolling,
        alt: 'Scrolling settings with mouse button detection, speed and direction controls',
      },
      {
        original: kayganNavigation,
        alt: 'Navigation settings for mouse side buttons and direction',
      },
      {
        original: kayganIcon,
        alt: 'Kaygan app icon',
        fit: 'contain',
      },
    ],
    platform: 'macOS',
  },
];
