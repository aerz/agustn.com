export type PostFrontmatter = {
  title: string;
  pubDate: string | Date;
  description?: string;
};

export type Post = {
  url: string;
  title: string;
  description?: string;
  date: Date;
};

export const getPosts = (): Post[] =>
  Object.values(
    import.meta.glob<{ url: string; frontmatter: PostFrontmatter }>(
      '../pages/posts/*.mdx',
      { eager: true },
    ),
  )
    .map(({ url, frontmatter }) => ({
      url,
      title: frontmatter.title,
      description: frontmatter.description,
      date: new Date(frontmatter.pubDate),
    }))
    .sort((a, b) => b.date.valueOf() - a.date.valueOf());
