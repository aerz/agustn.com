import rss, { pagesGlobToRssItems } from '@astrojs/rss';

export async function GET(context) {
  return rss({
    title: 'Writing by Agustín Cisneros',
    description:
      'Notes on software development, the web, and the small decisions behind building thoughtful products.',
    site: context.site,
    items: await pagesGlobToRssItems(import.meta.glob('./writing/*.mdx')),
  });
}
