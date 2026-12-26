import HomeBackLink from '@/components/HomeBackLink';
import PageHeader from '@/components/PageHeader';
import Shell from '@/components/Shell';
import { getCollection } from '@/lib/content';
import { pageMetadata, type PageMeta } from '@/lib/site';

const page: PageMeta = {
  title: 'Tags',
  path: '/tags/',
  description: 'Browse writing, notes, and projects by topic.',
  noindex: true,
};

export const metadata = pageMetadata(page);

export default function TagsIndex() {
  const tagCounts = new Map<string, number>();
  for (const entry of [...getCollection('blog'), ...getCollection('notes'), ...getCollection('projects')]) {
    for (const tag of entry.data.tags) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  }
  const tags = [...tagCounts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => a.tag.localeCompare(b.tag));

  return (
    <Shell page={page}>
      <HomeBackLink />
      <PageHeader title="Tags">Browse writing, notes, and projects by topic.</PageHeader>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-3">
        {tags.map(({ tag, count }) => (
          <a
            key={tag}
            href={`/tags/${encodeURIComponent(tag)}/`}
            className="flex items-baseline justify-between gap-3 rounded-[0.35rem] border border-accent/24 bg-accent/8 px-[0.8rem] py-[0.7rem] text-accent no-underline hover:border-accent/58 hover:bg-accent/16"
          >
            <span className="font-mono text-sm">#{tag}</span>
            <small className="text-xs whitespace-nowrap text-muted">
              {count} {count === 1 ? 'item' : 'items'}
            </small>
          </a>
        ))}
      </div>
    </Shell>
  );
}
