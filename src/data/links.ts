type BookmarkCategory =
  'People' | 'Design' | 'Development' | 'Curiosities' | 'Tools';

export type Bookmark = {
  title: string;
  url: string;
  description: string;
  category: BookmarkCategory;
  tags: string[];
};

export const BOOKMARKS: Bookmark[] = [
  // People
  {
    title: 'Amelia Wattenberger',
    url: 'https://wattenberger.com',
    description:
      'Essays and experiments about interfaces, data, and AI. Many of them are interactive.',
    category: 'People',
    tags: ['design', 'writing'],
  },
  {
    title: 'Carlos Vaz',
    url: 'https://carlosvaz.com',
    description:
      'Notes on NixOS, macOS, and self-hosting. He prefers declarative configurations.',
    category: 'People',
    tags: ['infrastructure', 'writing'],
  },
  {
    title: 'Bruno Schaatsbergen',
    url: 'https://bschaatsbergen.com',
    description:
      'Working notes on infrastructure, containers, and networking. He likes to know how systems work.',
    category: 'People',
    tags: ['engineering', 'infrastructure'],
  },
  {
    title: 'Protesilaos Stavrou',
    url: 'https://protesilaos.com',
    description:
      'Essays on Emacs, typography, and free software. He also writes about life.',
    category: 'People',
    tags: ['emacs', 'design'],
  },

  // Design
  {
    title: 'Butterick’s Practical Typography',
    url: 'https://practicaltypography.com',
    description:
      'Butterick’s book on typography. It explains the rules with strong opinions and examples.',
    category: 'Design',
    tags: ['typography', 'reading'],
  },
  {
    title: 'LOADMORE',
    url: 'https://loadmo.re',
    description:
      'A collection of mobile websites that ignore the usual patterns.',
    category: 'Design',
    tags: ['design', 'inspiration'],
  },
  {
    title: 'Color Leap',
    url: 'https://colorleap.app',
    description: '180 color palettes from the last 4,000 years.',
    category: 'Design',
    tags: ['color', 'history'],
  },
  {
    title: 'Kermit',
    url: 'https://www.kermit-font.com',
    description:
      'A typeface from the Dutch foundry Underware that you can write by hand.',
    category: 'Design',
    tags: ['typography', 'fonts'],
  },
  {
    title: 'The Monospace Web',
    url: 'https://owickstrom.github.io/the-monospace-web',
    description:
      'A minimalist web experiment that uses a monospace grid for everything.',
    category: 'Design',
    tags: ['design', 'web'],
  },

  // Development
  {
    title: 'Crafting Interpreters',
    url: 'https://craftinginterpreters.com',
    description:
      'A free book that teaches you to build two interpreters, one in Java and one in C.',
    category: 'Development',
    tags: ['programming', 'reading'],
  },
  {
    title: 'Explained from First Principles',
    url: 'https://explained-from-first-principles.com',
    description:
      'Detailed explanations of everyday technology, such as email and cryptography.',
    category: 'Development',
    tags: ['engineering', 'reading'],
  },
  {
    title: 'Two-Bit History',
    url: 'https://twobithistory.org',
    description: 'Essays about the technical history of computing.',
    category: 'Development',
    tags: ['history', 'reading'],
  },
  {
    title: 'Graphical Linear Algebra',
    url: 'https://graphicallinearalgebra.net',
    description: 'A blog that explains linear algebra with diagrams.',
    category: 'Development',
    tags: ['math', 'reading'],
  },
  {
    title: 'Visualizing Algorithms',
    url: 'https://bost.ocks.org/mike/algorithms/',
    description:
      'An interactive essay by Mike Bostock about algorithms and how to visualize them.',
    category: 'Development',
    tags: ['engineering', 'visualization'],
  },

  // Curiosities
  {
    title: 'Infinite Mac',
    url: 'https://infinitemac.org',
    description:
      'A classic Macintosh that runs in your browser. It comes with software and games.',
    category: 'Curiosities',
    tags: ['retro', 'internet'],
  },
  {
    title: 'Marginalia Search',
    url: 'https://marginalia-search.com',
    description:
      'An independent search engine for small websites with real content.',
    category: 'Curiosities',
    tags: ['internet', 'search'],
  },
  {
    title: 'Every Noise at Once',
    url: 'https://everynoise.com',
    description: 'A clickable map of thousands of music genres.',
    category: 'Curiosities',
    tags: ['music', 'internet'],
  },
  {
    title: 'Where in Warcraft?',
    url: 'https://www.whereinwarcraft.net',
    description:
      'A game that drops you somewhere in World of Warcraft and asks you to guess where you are.',
    category: 'Curiosities',
    tags: ['games', 'internet'],
  },
  {
    title: 'The Finer Gifs Club',
    url: 'https://thefinergifs.club',
    description:
      'Gifs from The Office, tagged so you can find the right reaction.',
    category: 'Curiosities',
    tags: ['humor', 'internet'],
  },
  {
    title: 'I Drank Every Cocktail',
    url: 'https://aaronson.org/blog/i-drank-every-cocktail',
    description:
      'Adam Aaronson drank every cocktail on the official IBA list. He wrote about what happened.',
    category: 'Curiosities',
    tags: ['food', 'reading'],
  },
  {
    title: 'Pwnagotchi',
    url: 'https://pwnagotchi.ai',
    description:
      'A Raspberry Pi that learns to capture Wi-Fi handshakes. It shows its mood on an e-ink screen.',
    category: 'Curiosities',
    tags: ['hardware', 'security'],
  },

  // Tools
  {
    title: 'Tiny Tools',
    url: 'https://tinytools.directory',
    description:
      'A list of small, free tools for making things. Many are experimental.',
    category: 'Tools',
    tags: ['tools', 'inspiration'],
  },
  {
    title: 'ValiDrive',
    url: 'https://www.grc.com/validrive.htm',
    description: 'It finds fake USB drives by measuring their real capacity.',
    category: 'Tools',
    tags: ['hardware', 'tools'],
  },
  {
    title: 'Use plain text email',
    url: 'https://useplaintext.email',
    description:
      'It explains why plain-text email is useful and lists clients that support it.',
    category: 'Tools',
    tags: ['email', 'tools'],
  },
];
