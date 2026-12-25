import HomeBackLink from '@/components/HomeBackLink';
import PageHeader from '@/components/PageHeader';
import Shell from '@/components/Shell';
import { getCollection } from '@/lib/content';
import { pageMetadata, type PageMeta } from '@/lib/site';

const page: PageMeta = {
  title: 'Notes',
  path: '/notes/',
  description:
    'Shorter working notes from what I am building: decisions, dead ends and small lessons, plus an archive of my older freeCodeCamp articles.',
};

export const metadata = pageMetadata(page);

export default function NotesIndex() {
  const notes = getCollection('notes').sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );

  return (
    <Shell page={page}>
      <HomeBackLink />
      <PageHeader title="Notes">Evergreen maps, working principles, and ideas I expect to keep revisiting.</PageHeader>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {notes.map((note) => (
          <article key={note.id} style={{ padding: '1.15rem 0', borderBottom: '1px solid var(--border)' }}>
            <a href={`/notes/${note.id}/`} style={{ textDecoration: 'none' }}>
              <h2 style={{ fontWeight: 500, fontSize: '1rem', lineHeight: 1.5, color: 'var(--text-heading)' }}>
                {note.data.title}
              </h2>
              <p style={{ fontSize: '0.9375rem', color: 'var(--text-nav)', lineHeight: 1.625, marginTop: '0.25rem' }}>
                {note.data.description}
              </p>
            </a>
          </article>
        ))}
      </div>
    </Shell>
  );
}
