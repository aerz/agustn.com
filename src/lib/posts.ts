import { withTrailingSlash } from '@lib/urls';

export type PostFrontmatter = {
  title: string;
  pubDate: string | Date;
  description: string;
  featured?: boolean;
};

export type Post = {
  url: string;
  title: string;
  description?: string;
  date: Date;
  featured: boolean;
};

export type PostYearGroup = {
  year: number;
  posts: Post[];
};

export const getPosts = (): Post[] =>
  Object.values(
    import.meta.glob<{ url: string; frontmatter: PostFrontmatter }>(
      '../pages/writing/*.mdx',
      { eager: true },
    ),
  )
    .map(({ url, frontmatter }) => ({
      url: withTrailingSlash(url),
      title: frontmatter.title,
      description: frontmatter.description,
      date: new Date(frontmatter.pubDate),
      featured: frontmatter.featured ?? false,
    }))
    .sort((a, b) => b.date.valueOf() - a.date.valueOf());

export const getFeaturedPosts = (): Post[] =>
  getPosts().filter((post) => post.featured);

export const getPostYear = (post: Post): number => post.date.getUTCFullYear();

export const groupPostsByYear = (posts: Post[]): PostYearGroup[] => {
  const groups = new Map<number, Post[]>();

  posts.forEach((post) => {
    const year = getPostYear(post);
    const group = groups.get(year);

    if (group) {
      group.push(post);
    } else {
      groups.set(year, [post]);
    }
  });

  return [...groups]
    .map(([year, groupPosts]) => ({ year, posts: groupPosts }))
    .sort((a, b) => b.year - a.year);
};
