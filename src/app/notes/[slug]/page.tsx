import { notFound } from 'next/navigation';
import BackLink from '@/components/BackLink';
import FormattedDate from '@/components/FormattedDate';
import Shell from '@/components/Shell';
import TagList from '@/components/TagList';
import { getCollection, getEntry, renderEntry } from '@/lib/content';
import { pageMetadata, type PageMeta } from '@/lib/site';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getCollection('notes').map((note) => ({ slug: note.id }));
}

function pageFor(slug: string) {
  const note = getEntry('notes', slug);
  if (!note) notFound();
  const page: PageMeta = {
    title: note.data.title,
    description: note.data.description,
    path: `/notes/${note.id}/`,
    ogImage: `/og/notes/${note.id}.png`,
  };
  return { note, page };
}

export async function generateMetadata({ params }: Params) {
  return pageMetadata(pageFor((await params).slug).page);
}

export default async function NotePage({ params }: Params) {
  const { note, page } = pageFor((await params).slug);
  const Content = await renderEntry('notes', note.id);

  return (
    <Shell page={page}>
      <article>
        <header className="mb-10">
          <BackLink href="/notes/">← Notes</BackLink>
          <div className="mb-4 font-mono text-sm text-muted">
            Note
            {note.data.updatedAt && (
              <>
                {' '}
                · Updated <FormattedDate date={note.data.updatedAt} />
              </>
            )}
          </div>
          <h1 className="mb-4 text-2xl font-medium text-heading">{note.data.title}</h1>
          <p className="text-lg leading-[1.75] text-muted">{note.data.description}</p>
          {note.data.tags.length > 0 && (
            <div className="mt-4">
              <TagList tags={note.data.tags} />
            </div>
          )}
        </header>

        <div className="prose">
          <Content />
        </div>
      </article>
    </Shell>
  );
}
