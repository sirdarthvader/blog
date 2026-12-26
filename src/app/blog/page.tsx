import HomeBackLink from '@/components/HomeBackLink';
import PageHeader from '@/components/PageHeader';
import PostCard from './PostCard';
import Shell from '@/components/Shell';
import { getCollection } from '@/lib/content';
import { getParts, getTopPosts } from '@/lib/links';
import { pageMetadata, type PageMeta } from '@/lib/site';

const page: PageMeta = {
  title: 'Writing',
  path: '/blog/',
  description:
    'Long-form writing on how web frameworks, build tools and systems work underneath, explained from first principles and backed by real code.',
};

export const metadata = pageMetadata(page);

export default function BlogIndex() {
  const all = getCollection('blog');
  const posts = getTopPosts();
  const allTags = [...new Set(all.flatMap((p) => p.data.tags))].sort();

  return (
    <Shell page={page}>
      <HomeBackLink />
      <PageHeader title="Writing">
        {all.length} {all.length === 1 ? 'article' : 'articles'} on development, research, and ideas.{' '}
        <a href="/map/">See how they connect</a>
      </PageHeader>

      {allTags.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <a href="/blog/" className="font-mono text-xs text-heading no-underline">
            all
          </a>
          {allTags.map((tag) => (
            <a key={tag} href={`/tags/${encodeURIComponent(tag)}/`} className="font-mono text-xs text-muted no-underline">
              #{tag}
            </a>
          ))}
        </div>
      )}

      <section className="mt-8" aria-labelledby="articles-heading">
        <h2 id="articles-heading" className="mb-3 text-base font-medium text-heading">
          Articles
        </h2>
        {posts.length > 0 ? (
          <div className="flex flex-col">
            {posts.map((post) => (
              <div key={post.id} className="border-b border-line py-5">
                <PostCard
                  title={post.data.title}
                  description={post.data.description}
                  publishedAt={post.data.publishedAt}
                  slug={post.id}
                  parts={getParts(post.id).map((part) => ({ slug: part.id, title: part.data.title }))}
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted">No posts found.</p>
        )}
      </section>
    </Shell>
  );
}
