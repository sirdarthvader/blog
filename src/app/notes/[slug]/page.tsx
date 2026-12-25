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
        <header style={{ marginBottom: '2.5rem' }}>
          <BackLink href="/notes/">← Notes</BackLink>
          <div
            style={{
              fontFamily: 'ui-monospace, monospace',
              fontSize: '0.875rem',
              color: 'var(--text-nav)',
              marginBottom: '1rem',
            }}
          >
            Note
            {note.data.updatedAt && (
              <>
                {' '}
                · Updated <FormattedDate date={note.data.updatedAt} />
              </>
            )}
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 500, marginBottom: '1rem', color: 'var(--text-heading)' }}>
            {note.data.title}
          </h1>
          <p style={{ color: 'var(--text-nav)', fontSize: '1.0625rem', lineHeight: 1.75 }}>{note.data.description}</p>
          {note.data.tags.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <TagList tags={note.data.tags} linkable />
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
