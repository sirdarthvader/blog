import BackLink from '@/components/BackLink';
import FormattedDate from '@/components/FormattedDate';
import Shell from '@/components/Shell';
import { getCollection } from '@/lib/content';
import { pageMetadata, type PageMeta } from '@/lib/site';
import s from './tag.module.css';

type Params = { params: Promise<{ tag: string }> };

export const dynamicParams = false;

type Item = { collection: string; href: string; title: string; description: string; tags: string[]; date?: Date };

function allItems(): Item[] {
  return [
    ...getCollection('blog').map((entry) => ({
      collection: 'Blog',
      href: `/blog/${entry.id}/`,
      title: entry.data.title,
      description: entry.data.description,
      tags: entry.data.tags,
      date: entry.data.publishedAt,
    })),
    ...getCollection('notes').map((entry) => ({
      collection: 'Note',
      href: `/notes/${entry.id}/`,
      title: entry.data.title,
      description: entry.data.description,
      tags: entry.data.tags,
      date: entry.data.updatedAt,
    })),
    ...getCollection('projects').map((entry) => ({
      collection: 'Project',
      href: `/projects/${entry.id}/`,
      title: entry.data.title,
      description: entry.data.description,
      tags: entry.data.tags,
      date: entry.data.publishedAt,
    })),
  ];
}

export function generateStaticParams() {
  return [...new Set(allItems().flatMap((item) => item.tags))].map((tag) => ({ tag }));
}

function pageFor(tag: string): PageMeta {
  return {
    title: `#${tag}`,
    description: `Writing, notes, and projects tagged ${tag}.`,
    path: `/tags/${tag}/`,
    noindex: true,
  };
}

export async function generateMetadata({ params }: Params) {
  return pageMetadata(pageFor(decodeURIComponent((await params).tag)));
}

export default async function TagPage({ params }: Params) {
  const tag = decodeURIComponent((await params).tag);
  const items = allItems()
    .filter((item) => item.tags.includes(tag))
    .sort((a, b) => (b.date?.valueOf() ?? 0) - (a.date?.valueOf() ?? 0) || a.title.localeCompare(b.title));

  return (
    <Shell page={pageFor(tag)}>
      <header style={{ marginBottom: '2.5rem' }}>
        <BackLink href="/tags/">← Tags</BackLink>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 500, marginBottom: '0.5rem', color: 'var(--text-heading)' }}>
          #{tag}
        </h1>
        <p style={{ color: 'var(--text-nav)', fontSize: '0.9375rem' }}>
          {items.length} {items.length === 1 ? 'item' : 'items'} tagged with {tag}.
        </p>
      </header>

      <div className={s.list}>
        {items.map((item) => (
          <article key={item.href} className={s.item}>
            <a href={item.href}>
              <div className={s.meta}>
                <span>{item.collection}</span>
                {item.date && (
                  <>
                    <span>·</span>
                    <FormattedDate date={item.date} />
                  </>
                )}
              </div>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
            </a>
          </article>
        ))}
      </div>
    </Shell>
  );
}
