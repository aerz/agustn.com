import rss, { pagesGlobToRssItems } from '@astrojs/rss';

export async function GET(context) {
  return rss({
    title: 'agustn.com',
    description: 'agustn.com blog',
    site: context.site,
    items: await pagesGlobToRssItems(import.meta.glob('./posts/*.mdx')),
  });
}
