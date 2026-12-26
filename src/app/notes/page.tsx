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

      <div className="flex flex-col">
        {notes.map((note) => (
          <article key={note.id} className="border-b border-line py-[1.15rem]">
            <a href={`/notes/${note.id}/`} className="no-underline">
              <h2 className="text-base leading-normal font-medium text-heading">{note.data.title}</h2>
              <p className="mt-1 text-md leading-relaxed text-muted">{note.data.description}</p>
            </a>
          </article>
        ))}
      </div>
    </Shell>
  );
}
