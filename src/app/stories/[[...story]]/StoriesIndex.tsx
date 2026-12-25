import HomeBackLink from '@/components/HomeBackLink';
import PageHeader from '@/components/PageHeader';
import Shell from '@/components/Shell';
import StoryCard from '@/components/StoryCard';
import { getCollection } from '@/lib/content';
import { getAllStories } from '@/lib/contentGraph';
import { absolute, type PageMeta } from '@/lib/site';
import s from './stories.module.css';

const stories = () =>
  getAllStories(getCollection('blog')).sort((a, b) => (b.updatedAt?.valueOf() ?? 0) - (a.updatedAt?.valueOf() ?? 0));

export const storiesIndexPage = (): PageMeta => ({
  title: 'Stories',
  seoTitle: 'Programming Stories and Learning Paths',
  description: 'Connected reading paths through larger programming topics.',
  path: '/stories/',
  noindex: stories().length === 0,
});

export default function StoriesIndex() {
  const list = stories();
  const pageUrl = absolute('/stories/');
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Stories',
      description: 'Connected reading paths through larger programming topics.',
      url: pageUrl,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: list.map((story, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: story.title,
          url: absolute(story.href),
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Stories', item: pageUrl }],
    },
  ];

  return (
    <Shell page={storiesIndexPage()} structuredData={structuredData}>
      <HomeBackLink />
      <PageHeader title="Stories">Connected reading paths through larger programming topics.</PageHeader>

      {list.length > 0 ? (
        <div className={s.list}>
          {list.map((story) => (
            <div key={story.id} className={s.item}>
              <StoryCard story={story} />
            </div>
          ))}
        </div>
      ) : (
        <p style={{ color: 'var(--text-nav)' }}>No stories yet.</p>
      )}
    </Shell>
  );
}
