import { CONTACT_SOCIALS } from '@data/contact';
import { SITE_DESCRIPTION, SITE_JOB_TITLE, SITE_NAME } from '@data/site';

export type JsonLd = Record<string, unknown>;

const siteOrigin = (origin: string) => origin.replace(/\/+$/, '');

export const serializeJsonLd = (data: unknown) =>
  JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

export const buildPersonJsonLd = (origin: string): JsonLd => {
  const site = siteOrigin(origin);

  return {
    '@type': 'Person',
    '@id': `${site}/#person`,
    name: SITE_NAME,
    url: `${site}/`,
    jobTitle: SITE_JOB_TITLE,
    description: SITE_DESCRIPTION,
    sameAs: CONTACT_SOCIALS.map(({ href }) => href),
  };
};

export const buildWebsiteJsonLd = (origin: string): JsonLd => {
  const site = siteOrigin(origin);

  return {
    '@type': 'WebSite',
    '@id': `${site}/#website`,
    url: `${site}/`,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    inLanguage: 'en',
    publisher: { '@id': `${site}/#person` },
  };
};

export type ArticleJsonLdInput = {
  origin: string;
  url: string;
  title: string;
  description: string;
  publishedTime: string;
  image: string;
};

export const buildArticleJsonLd = ({
  origin,
  url,
  title,
  description,
  publishedTime,
  image,
}: ArticleJsonLdInput): JsonLd => {
  const site = siteOrigin(origin);

  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: title,
    description,
    datePublished: publishedTime,
    author: { '@id': `${site}/#person` },
    publisher: { '@id': `${site}/#person` },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    image,
    url,
    inLanguage: 'en',
    isPartOf: { '@id': `${site}/#website` },
  };
};
