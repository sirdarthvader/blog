import HomeBackLink from '@/components/HomeBackLink';
import PageHeader from '@/components/PageHeader';
import PostCard from '@/components/PostCard';
import Shell from '@/components/Shell';
import StoryCard from '@/components/StoryCard';
import { getCollection } from '@/lib/content';
import { getAllStories } from '@/lib/contentGraph';
import { pageMetadata, type PageMeta } from '@/lib/site';
import s from './blog.module.css';

const page: PageMeta = {
  title: 'Writing',
  path: '/blog/',
  description:
    'Long-form writing on how web frameworks, build tools and systems work underneath, explained from first principles and backed by real code.',
};

export const metadata = pageMetadata(page);

const tagLink = { fontFamily: 'ui-monospace, monospace', fontSize: '0.75rem', textDecoration: 'none' };

export default function BlogIndex() {
  const allPosts = getCollection('blog').sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());
  const allTags = [...new Set(allPosts.flatMap((p) => p.data.tags))].sort();
  const stories = getAllStories(allPosts).sort(
    (a, b) => (b.updatedAt?.valueOf() ?? 0) - (a.updatedAt?.valueOf() ?? 0),
  );
  const posts = allPosts.filter((p) => !p.data.story);

  return (
    <Shell page={page}>
      <HomeBackLink />
      <PageHeader title="Writing">
        {allPosts.length} {allPosts.length === 1 ? 'article' : 'articles'}
        {stories.length > 0 && ` and ${stories.length} ${stories.length === 1 ? 'story' : 'stories'}`} on development,
        research, and ideas.
      </PageHeader>

      {allTags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
          <a href="/blog/" style={{ ...tagLink, color: 'var(--text-heading)' }}>
            all
          </a>
          {allTags.map((tag) => (
            <a key={tag} href={`/tags/${encodeURIComponent(tag)}/`} style={{ ...tagLink, color: 'var(--text-nav)' }}>
              #{tag}
            </a>
          ))}
        </div>
      )}

      {stories.length > 0 && (
        <section className={s.section} aria-labelledby="stories-heading">
          <div className={s.headingRow}>
            <h2 id="stories-heading">Stories</h2>
            <a href="/stories/">All Stories</a>
          </div>
          <div className={s.list}>
            {stories.map((story) => (
              <div key={story.id} className={s.item}>
                <StoryCard story={story} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className={s.section} aria-labelledby="articles-heading">
        <h2 id="articles-heading">Articles</h2>
        {posts.length > 0 ? (
          <div className={s.list}>
            {posts.map((post) => (
              <div key={post.id} className={s.item}>
                <PostCard
                  title={post.data.title}
                  description={post.data.description}
                  publishedAt={post.data.publishedAt}
                  slug={post.id}
                />
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--text-nav)' }}>No posts found.</p>
        )}
      </section>
    </Shell>
  );
}
