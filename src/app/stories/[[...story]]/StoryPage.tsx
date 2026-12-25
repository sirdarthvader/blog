import { notFound } from 'next/navigation';
import Shell from '@/components/Shell';
import { getCollection } from '@/lib/content';
import { getStoryGraph } from '@/lib/contentGraph';
import { absolute, type PageMeta } from '@/lib/site';
import s from './story.module.css';

export function storyFor(id: string) {
  const posts = getCollection('blog');
  if (!posts.some((post) => post.data.story?.id === id)) notFound();
  const graph = getStoryGraph(posts, id);
  const page: PageMeta = {
    title: `${graph.title} Story`,
    seoTitle:
      graph.id === 'graphs' ? 'Learn Graphs for Programming from First Principles' : `${graph.title}: Learn from First Principles`,
    description: graph.description,
    path: graph.href,
  };
  return { graph, page };
}

function relationLabel(type: 'parent' | 'depends-on' | 'related') {
  if (type === 'depends-on') return 'builds on';
  if (type === 'related') return 'relates to';
  return 'belongs to';
}

export default function StoryPage({ id }: { id: string }) {
  const { graph, page } = storyFor(id);
  const hub = graph.posts.find((post) => post.role === 'hub');
  const chapters = graph.posts.filter((post) => post.role === 'chapter');
  const visibleLinks = graph.links.filter((link) => link.type !== 'parent');
  const storyUrl = absolute(graph.href);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: graph.title,
      description: graph.description,
      url: storyUrl,
      mainEntity: {
        '@type': 'ItemList',
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        itemListElement: graph.posts.map((post, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: post.title,
          description: post.description,
          url: absolute(post.href),
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Stories', item: absolute('/stories/') },
        { '@type': 'ListItem', position: 2, name: graph.title, item: storyUrl },
      ],
    },
  ];

  return (
    <Shell page={page} structuredData={structuredData}>
      <div className={s.backLinks}>
        <a href="/stories/">← Stories</a>
        <a href="/blog/">Writing</a>
      </div>

      <header className={s.hero}>
        <p>story</p>
        <h1>{graph.title}</h1>
        <span>{graph.description}</span>
      </header>

      {hub && (
        <section className={s.section} aria-labelledby="story-hub">
          <h2 id="story-hub">Hub</h2>
          <a className={s.card} href={hub.href}>
            <span>{hub.title}</span>
            <p>{hub.description}</p>
          </a>
        </section>
      )}

      {chapters.length > 0 && (
        <section className={s.section} aria-labelledby="story-chapters">
          <h2 id="story-chapters">Reading Path</h2>
          <ol className={s.list}>
            {chapters.map((post) => (
              <li key={post.id}>
                <a href={post.href}>
                  <span>{post.order}</span>
                  <strong>{post.title}</strong>
                  <p>{post.description}</p>
                </a>
              </li>
            ))}
          </ol>
        </section>
      )}

      {visibleLinks.length > 0 && (
        <section className={s.section} aria-labelledby="story-links">
          <h2 id="story-links">Connections</h2>
          <p className={s.note}>These show why the reading path is ordered this way.</p>
          <ul className={s.links}>
            {visibleLinks.map((link) => {
              const source = graph.posts.find((post) => post.id === link.source);
              const target = graph.posts.find((post) => post.id === link.target);
              if (!source || !target) return null;
              const [from, to] = link.type === 'depends-on' ? [target, source] : [source, target];

              return (
                <li key={`${link.source}-${link.type}-${link.target}`}>
                  <a href={from.href}>{from.title}</a>
                  <span>{relationLabel(link.type)}</span>
                  <a href={to.href}>{to.title}</a>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </Shell>
  );
}
