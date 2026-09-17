const whitespacePattern = /\s+/;

export type SearchItem = {
  readonly searchText: string;
  readonly tags: ReadonlySet<string>;
};

const splitWords = (value: string) =>
  value.trim().split(whitespacePattern).filter(Boolean);

export const getSearchTerms = (value: string) =>
  splitWords(value.toLowerCase());

export const getTagSet = (value: string): ReadonlySet<string> =>
  new Set(splitWords(value));

export const matchesSearch = (
  item: SearchItem,
  searchTerms: readonly string[],
  activeTagNames: readonly string[],
) =>
  searchTerms.every((term) => item.searchText.includes(term)) &&
  activeTagNames.every((tag) => item.tags.has(tag));
