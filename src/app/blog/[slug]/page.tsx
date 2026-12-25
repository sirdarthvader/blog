import { notFound } from 'next/navigation';
import FormattedDate from '@/components/FormattedDate';
import GiscusComments from '@/components/GiscusComments';
import Shell from '@/components/Shell';
import StoryNav from '@/components/StoryNav';
import TagList from '@/components/TagList';
import { getCollection, getEntry, renderEntry } from '@/lib/content';
import { getStoryNavigation } from '@/lib/contentGraph';
import { absolute, pageMetadata, type PageMeta } from '@/lib/site';
import s from './post.module.css';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getCollection('blog').map((post) => ({ slug: post.id }));
}

function pageFor(slug: string) {
  const post = getEntry('blog', slug);
  if (!post) notFound();
  const page: PageMeta = {
    title: post.data.title,
    seoTitle: post.data.seoTitle,
    description: post.data.description,
    path: `/blog/${post.id}/`,
    ogImage: `/og/blog/${post.id}.png`,
    article: true,
    publishedAt: post.data.publishedAt,
    updatedAt: post.data.updatedAt,
    tags: post.data.tags,
  };
  return { post, page };
}

export async function generateMetadata({ params }: Params) {
  return pageMetadata(pageFor((await params).slug).page);
}

export default async function BlogPost({ params }: Params) {
  const { post, page } = pageFor((await params).slug);
  const Content = await renderEntry('blog', post.id);
  const navigation = getStoryNavigation(getCollection('blog'), post);
  const { title, seoTitle, description, publishedAt, updatedAt, tags } = post.data;

  const pageUrl = absolute(page.path);
  const storyUrl = navigation ? absolute(navigation.story.href) : undefined;
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: seoTitle ?? title,
      name: title,
      description,
      url: pageUrl,
      datePublished: publishedAt.toISOString(),
      ...(updatedAt ? { dateModified: updatedAt.toISOString() } : {}),
      keywords: tags,
      author: { '@type': 'Person', name: 'Ashish Nandan Singh', url: absolute('/') },
      publisher: { '@type': 'Person', name: 'Ashish Nandan Singh', url: absolute('/') },
      ...(navigation
        ? {
            isPartOf: { '@type': 'CollectionPage', name: navigation.story.title, url: storyUrl },
            position: navigation.current.role === 'hub' ? 0 : navigation.current.order,
          }
        : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Writing', item: absolute('/blog/') },
        ...(navigation ? [{ '@type': 'ListItem', position: 2, name: navigation.story.title, item: storyUrl }] : []),
        { '@type': 'ListItem', position: navigation ? 3 : 2, name: title, item: pageUrl },
      ],
    },
  ];

  return (
    <Shell page={page} structuredData={structuredData}>
      <article>
        <header style={{ marginBottom: '2.5rem' }}>
          <div className={s.backLinks}>
            {navigation ? (
              <a href={navigation.story.href} className={s.backLink}>
                ← {navigation.story.title}
              </a>
            ) : (
              <a href="/blog/" className={s.backLink}>
                ← Writing
              </a>
            )}
            {navigation && (
              <a href="/blog/" className={`${s.backLink} ${s.secondary}`}>
                Writing
              </a>
            )}
          </div>
          <div className={s.dates}>
            <FormattedDate date={publishedAt} />
            {updatedAt && (
              <>
                <span>·</span>
                <span>
                  Updated <FormattedDate date={updatedAt} />
                </span>
              </>
            )}
          </div>
          <h1
            style={{
              fontSize: '1.5rem',
              fontWeight: 500,
              letterSpacing: '-0.015em',
              marginBottom: '1rem',
              color: 'var(--text-heading)',
            }}
          >
            {title}
          </h1>
          <p style={{ color: 'var(--text-nav)', fontSize: '1.0625rem', lineHeight: 1.75 }}>{description}</p>
          {tags.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <TagList tags={tags} linkable />
            </div>
          )}
        </header>

        {navigation && <StoryNav navigation={navigation} />}

        <div className="prose">
          <Content />
        </div>

        <footer style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
          <GiscusComments />
        </footer>
      </article>
    </Shell>
  );
}
