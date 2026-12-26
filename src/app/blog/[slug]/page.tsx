import { notFound } from 'next/navigation';
import BackLink from '@/components/BackLink';
import FormattedDate from '@/components/FormattedDate';
import GiscusComments from './GiscusComments';
import PostLinks from './PostLinks';
import Shell from '@/components/Shell';
import TagList from '@/components/TagList';
import { getCollection, getEntry, renderEntry } from '@/lib/content';
import { absolute, pageMetadata, type PageMeta } from '@/lib/site';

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
  const { title, seoTitle, description, publishedAt, updatedAt, tags, partOf } = post.data;
  const parent = partOf ? getEntry('blog', partOf) : undefined;

  const pageUrl = absolute(page.path);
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
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Writing', item: absolute('/blog/') },
        ...(parent
          ? [{ '@type': 'ListItem', position: 2, name: parent.data.title, item: absolute(`/blog/${parent.id}/`) }]
          : []),
        { '@type': 'ListItem', position: parent ? 3 : 2, name: title, item: pageUrl },
      ],
    },
  ];

  return (
    <Shell page={page} structuredData={structuredData}>
      <article>
        <header className="mb-10">
          <div className="flex">
            {parent ? (
              <BackLink href={`/blog/${parent.id}/`}>← {parent.data.title}</BackLink>
            ) : (
              <BackLink href="/blog/">← Writing</BackLink>
            )}
          </div>
          <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-sm whitespace-nowrap text-muted">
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
          <h1 className="mb-4 text-2xl font-medium tracking-[-0.015em] text-heading">{title}</h1>
          <p className="text-lg leading-[1.75] text-muted">{description}</p>
          {tags.length > 0 && (
            <div className="mt-4">
              <TagList tags={tags} />
            </div>
          )}
        </header>

        <div className="prose">
          <Content />
        </div>

        <PostLinks post={post} parent={parent} />

        <footer className="mt-16 border-t border-line pt-8">
          <GiscusComments />
        </footer>
      </article>
    </Shell>
  );
}
