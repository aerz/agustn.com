type BookmarkCategory = 'Personal' | 'Design' | 'Development' | 'Misc';

export type Bookmark = {
  title: string;
  url: string;
  description: string;
  category: BookmarkCategory;
  tags: string[];
};

export const BOOKMARKS: Bookmark[] = [
  {
    title: 'Brian Lovin',
    url: 'https://brianlovin.com',
    description:
      'Product designer sharing notes on craft, tools, and software design.',
    category: 'Personal',
    tags: ['design', 'product'],
  },
  {
    title: 'Rauno Freiberg',
    url: 'https://rauno.me',
    description:
      'Interaction design and interface experiments from a Vercel design engineer.',
    category: 'Personal',
    tags: ['design', 'engineering'],
  },
  {
    title: 'Emil Kowalski',
    url: 'https://emilkowal.ski',
    description:
      'Notes on interface animation, interaction design, and frontend craft.',
    category: 'Personal',
    tags: ['design', 'animation'],
  },
  {
    title: 'Paco Coursey',
    url: 'https://paco.me',
    description:
      'Design engineer working on interfaces, typography, and tooling.',
    category: 'Personal',
    tags: ['design', 'engineering'],
  },
  {
    title: 'Lee Robinson',
    url: 'https://leerob.com',
    description:
      'Essays on developer experience, career growth, and building for the web.',
    category: 'Personal',
    tags: ['career', 'engineering'],
  },
  {
    title: 'Julian Lehr',
    url: 'https://julian.digital',
    description:
      'Product strategy essays on interfaces, attention, and digital products.',
    category: 'Personal',
    tags: ['product', 'writing'],
  },
  {
    title: 'Jhey Tompkins',
    url: 'https://jhey.dev',
    description:
      'Creative coding experiments with CSS, animation, and web APIs.',
    category: 'Personal',
    tags: ['css', 'animation'],
  },
  {
    title: 'shadcn',
    url: 'https://shadcn.com',
    description:
      'Design engineer behind shadcn/ui sharing components and interface patterns.',
    category: 'Personal',
    tags: ['open-source', 'engineering'],
  },
  {
    title: 'Guillermo Rauch',
    url: 'https://rauchg.com',
    description: 'Vercel CEO writing about the web, AI, and product velocity.',
    category: 'Personal',
    tags: ['engineering', 'product'],
  },
  {
    title: 'Evil Rabbit',
    url: 'https://evilrabbit.com',
    description:
      'Design engineering, brand, and interface details from Vercel.',
    category: 'Personal',
    tags: ['design', 'engineering'],
  },
  {
    title: 'Thomas Ricouard',
    url: 'https://dimillian.app',
    description:
      'Independent developer building AI-powered apps and open source tools.',
    category: 'Personal',
    tags: ['engineering', 'ai'],
  },
  {
    title: 'Godly',
    url: 'https://godly.website',
    description:
      'Curated gallery of astronomically good web design inspiration.',
    category: 'Design',
    tags: ['inspiration', 'design'],
  },
  {
    title: 'Design Loom',
    url: 'https://designloom.co',
    description:
      'A curated collection of the best-designed websites and products.',
    category: 'Design',
    tags: ['inspiration', 'design'],
  },
  {
    title: 'Glaze',
    url: 'https://glaze.design',
    description:
      'Desktop app for designing and shipping custom interface styles.',
    category: 'Design',
    tags: ['design', 'tools'],
  },
  {
    title: 'Jason Yuan',
    url: 'https://jasonyuan.design',
    description:
      'Product design portfolio exploring interfaces and AI-native products.',
    category: 'Design',
    tags: ['design', 'product'],
  },
  {
    title: 'Mahlke',
    url: 'https://mahlke.design',
    description:
      'Design essays and resources about interface design and Figma workflows.',
    category: 'Design',
    tags: ['design', 'writing'],
  },
  {
    title: 'Devouring Details',
    url: 'https://devouringdetails.com',
    description:
      'An in-depth course on interaction design and interface details.',
    category: 'Design',
    tags: ['design', 'reading'],
  },
  {
    title: 'Spotted in Prod',
    url: 'https://spottedinprod.com',
    description: 'Catalog of interaction patterns spotted in production apps.',
    category: 'Design',
    tags: ['design', 'inspiration'],
  },
  {
    title: 'Bauhaus Clock',
    url: 'https://bauhausclock.com',
    description:
      'A playful clock experiment inspired by Bauhaus design and motion.',
    category: 'Design',
    tags: ['design', 'animation'],
  },
  {
    title: 'Fonts In Use',
    url: 'https://fontsinuse.com',
    description: 'An independent archive of typography in real-world design.',
    category: 'Design',
    tags: ['typography', 'inspiration'],
  },
  {
    title: 'Animations.dev',
    url: 'https://animations.dev',
    description:
      'Course on web animation by Emil Kowalski with practical patterns.',
    category: 'Development',
    tags: ['animation', 'web'],
  },
  {
    title: 'Making Software',
    url: 'https://makingsoftware.com',
    description: 'Interviews and essays about how great software gets built.',
    category: 'Development',
    tags: ['engineering', 'productivity'],
  },
  {
    title: 'shadcn/ui',
    url: 'https://ui.shadcn.com',
    description:
      'Accessible, customizable components built with Radix and Tailwind.',
    category: 'Development',
    tags: ['engineering', 'open-source'],
  },
  {
    title: 'Linear',
    url: 'https://linear.app',
    description:
      'Issue tracking and project planning tool with a focus on speed.',
    category: 'Development',
    tags: ['product', 'design'],
  },
  {
    title: 'Craft',
    url: 'https://craft.do',
    description: 'Documents and notes app for writing, planning, and sharing.',
    category: 'Development',
    tags: ['productivity', 'tools'],
  },
  {
    title: 'Resend',
    url: 'https://resend.com',
    description: 'Email API for developers with a modern developer experience.',
    category: 'Development',
    tags: ['engineering', 'tools'],
  },
  {
    title: 'Liveblocks',
    url: 'https://liveblocks.io',
    description:
      'Collaborative experiences toolkit for building multiplayer products.',
    category: 'Development',
    tags: ['engineering', 'web'],
  },
  {
    title: 'OpenAI',
    url: 'https://openai.com',
    description:
      'Research and products for building with artificial intelligence.',
    category: 'Development',
    tags: ['ai', 'product'],
  },
  {
    title: 'Liquid Glass',
    url: 'https://liquid-glass.maxrovensky.com',
    description:
      "A CSS experiment recreating Apple's liquid glass material on the web.",
    category: 'Development',
    tags: ['css', 'inspiration'],
  },
  {
    title: 'CSS-Tricks',
    url: 'https://css-tricks.com',
    description:
      'Articles, guides, and snippets about CSS and frontend development.',
    category: 'Development',
    tags: ['css', 'reading'],
  },
  {
    title: 'Paul Graham',
    url: 'https://paulgraham.com',
    description: 'Essays on startups, programming, and how to think clearly.',
    category: 'Misc',
    tags: ['writing', 'reading'],
  },
  {
    title: 'Nat Friedman',
    url: 'https://nat.org',
    description:
      'Investor and former GitHub CEO writing about AI and technology.',
    category: 'Misc',
    tags: ['ai', 'reading'],
  },
  {
    title: 'Mitul Shah',
    url: 'https://mitul.ca',
    description:
      'Product designer and engineer sharing work and interface experiments.',
    category: 'Misc',
    tags: ['design', 'engineering'],
  },
  {
    title: 'Ryo Lu',
    url: 'https://os.ryo.lu',
    description:
      'Designer at Cursor building operating-system-like web experiences.',
    category: 'Misc',
    tags: ['design', 'tools'],
  },
  {
    title: 'MDN Web Docs',
    url: 'https://developer.mozilla.org',
    description:
      'Reference documentation for web standards, HTML, CSS, and JavaScript.',
    category: 'Misc',
    tags: ['web', 'reading'],
  },
  {
    title: 'GitHub',
    url: 'https://github.com',
    description: 'Platform for hosting, reviewing, and collaborating on code.',
    category: 'Misc',
    tags: ['tools', 'open-source'],
  },
];
