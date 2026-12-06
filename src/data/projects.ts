import type { ImageMetadata } from 'astro';
import type { Tech } from '@data/tech';
import octarineSearchPreview from '@assets/projects/octarine-raycast/search-notes-preview.png';
import octarineSearchNotes from '@assets/projects/octarine-raycast/search-notes-results.png';
import octarineAttachments from '@assets/projects/octarine-raycast/search-attachments-grid.png';
import kayganScrolling from '@assets/projects/kaygan/scrolling.jpeg';
import kayganNavigation from '@assets/projects/kaygan/navigation.jpeg';
import kayganIcon from '@assets/projects/kaygan/icon.png';

export type ProjectImage = {
  original: ImageMetadata;
  alt: string;
  fit?: 'cover' | 'contain';
};

export type ProjectLink = {
  name: string;
  url: string;
  icon: 'github' | 'raycast';
};

export type Project = {
  slug: string;
  title: string;
  url: string;
  availableOn?: ProjectLink[];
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
    availableOn: [
      {
        name: 'Raycast Store',
        url: 'https://www.raycast.com/aerz/octarine',
        icon: 'raycast',
      },
    ],
    description:
      'A Raycast extension that searches Octarine notes and attachments.',
    stack: ['TypeScript', 'React', 'Node.js'],
    about:
      'Octarine is my favorite note-taking app, and Raycast is my default launcher on macOS. No extension connected the two apps yet, so I built one. Now I can find a note as quickly as I launch an app. The extension searches notes and attachments from every workspace inside Raycast.',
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
    description:
      'A macOS app that adjusts mouse scrolling and side-button navigation.',
    stack: ['Swift'],
    about:
      'I wanted more control over how a regular mouse behaves on macOS. The tools I found often did more than I needed, received little maintenance, or felt like scripts more than complete apps. I built Kaygan as a focused alternative.',
    images: [
      {
        original: kayganScrolling,
        alt: 'Scrolling settings for mouse button detection, speed, and direction',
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
