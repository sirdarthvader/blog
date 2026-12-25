// What goes in every page's <head> (title, description, canonical, Open Graph) and its JSON-LD.
import type { Metadata } from 'next';

export const SITE_URL = 'https://promax.dev';
export const SITE_NAME = 'Ashish Nandan Singh';

const absolute = (path: string) => new URL(path, SITE_URL).href;

export type PageMeta = {
  title: string;
  seoTitle?: string;
  description?: string;
  /** The page's path, with its trailing slash: '/blog/'. */
  path: string;
  ogImage?: string;
  article?: boolean;
  publishedAt?: Date;
  updatedAt?: Date;
  tags?: string[];
  noindex?: boolean;
};

const DEFAULT_DESCRIPTION = 'Developer, writer, builder.';

export function fullTitle({ title, seoTitle }: Pick<PageMeta, 'title' | 'seoTitle'>) {
  const pageTitle = seoTitle ?? title;
  return pageTitle === 'Home' ? 'Ashish Nandan Singh — Platform R&D Engineer' : `${pageTitle} — ${SITE_NAME}`;
}

export function pageMetadata(page: PageMeta): Metadata {
  const title = fullTitle(page);
  const description = page.description ?? DEFAULT_DESCRIPTION;
  const url = absolute(page.path);
  const image = absolute(page.ogImage ?? '/og-default.png');

  return {
    title: { absolute: title },
    description,
    // A page's `alternates` replaces the layout's rather than merging, so the RSS link lives here.
    alternates: {
      canonical: url,
      types: { 'application/rss+xml': [{ url: '/rss.xml', title: 'Ashish Nandan Singh — Blog' }] },
    },
    robots: page.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: page.article ? 'article' : 'website',
      siteName: SITE_NAME,
      url,
      title,
      description,
      images: [image],
      ...(page.article && {
        publishedTime: page.publishedAt?.toISOString(),
        modifiedTime: page.updatedAt?.toISOString(),
        tags: page.tags,
      }),
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

type JsonLd = Record<string, unknown>;

/** The Person / WebSite / WebPage graph every page carries, plus a BlogPosting for articles. */
export function baseStructuredData(page: PageMeta, extra: JsonLd[] = []): JsonLd[] {
  const description = page.description ?? DEFAULT_DESCRIPTION;
  const canonical = absolute(page.path);
  const personId = absolute('/#person');
  const websiteId = absolute('/#website');
  const webPageId = `${canonical}#webpage`;

  const graph: JsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': personId,
        name: SITE_NAME,
        url: absolute('/'),
        jobTitle: 'Platform R&D Engineer',
        sameAs: ['https://github.com/sirdarthvader', 'https://linkedin.com/in/ashish-nandan-singh'],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: absolute('/'),
        name: SITE_NAME,
        description: 'Writing on platform engineering, software systems, and learning by building.',
        inLanguage: 'en',
        author: { '@id': personId },
      },
      {
        '@type': 'WebPage',
        '@id': webPageId,
        url: canonical,
        name: fullTitle(page),
        description,
        isPartOf: { '@id': websiteId },
        about: { '@id': personId },
        inLanguage: 'en',
      },
      ...(page.article && page.publishedAt && extra.length === 0
        ? [
            {
              '@type': 'BlogPosting',
              '@id': `${canonical}#article`,
              mainEntityOfPage: { '@id': webPageId },
              headline: page.title,
              description,
              datePublished: page.publishedAt.toISOString(),
              dateModified: (page.updatedAt ?? page.publishedAt).toISOString(),
              author: { '@id': personId },
              publisher: { '@id': personId },
              keywords: page.tags ?? [],
              inLanguage: 'en',
            },
          ]
        : []),
    ],
  };

  return [graph, ...extra];
}

export { absolute };
