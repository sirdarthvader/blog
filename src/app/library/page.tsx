import HomeBackLink from '@/components/HomeBackLink';
import { layoutMap } from '@/components/mind-map/layout';
import PageHeader from '@/components/PageHeader';
import Shell from '@/components/Shell';
import { pageMetadata, type PageMeta } from '@/lib/site';
import { bookById, books, links, mapSections, notes, paths } from './books';
import BookShelf from './BookShelf';
import LibraryMap from './LibraryMap';

const page: PageMeta = {
  title: 'Library',
  path: '/library/',
  description: `The ${books.length} books on my shelves, drawn as a map of how they connect: shared ideas, opposing views, and orders to read them in.`,
};

export const metadata = pageMetadata(page);

const wideMap = layoutMap(mapSections, links, { width: 920, height: 690, margin: 70, letter: 7.6, dot: 1 });
const tallMap = layoutMap(mapSections, links, { width: 380, height: 690, margin: 46, letter: 5.9, dot: 0.68 });

export default function LibraryPage() {
  return (
    <Shell page={page} wide>
      <HomeBackLink />
      <PageHeader title="Library">The {books.length} books on my shelves, and how they connect.</PageHeader>

      <div id="map">
        <LibraryMap wide={wideMap} tall={tallMap} />
      </div>

      <section className="mt-18" aria-labelledby="shelves-heading">
        <h2 id="shelves-heading" className="text-xl font-medium text-heading">
          The shelves
        </h2>
        <p className="mt-1 mb-6 text-md text-muted">
          Take one down. Thicker books are longer reads.
          {Object.keys(notes).length > 0 && ' A ribbon means I have something to say about it.'}
        </p>
        <BookShelf />
      </section>

      <section className="mt-18" aria-labelledby="paths-heading">
        <h2 id="paths-heading" className="text-xl font-medium text-heading">
          Not sure where to start?
        </h2>
        <p className="mt-1 mb-8 text-md text-muted">Pick a path and the map will walk you through it, a book at a time.</p>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-x-12 gap-y-8">
          {paths.map((path) => (
            <li key={path.name}>
              <a href="#map" data-route={path.name} className="group block leading-[1.45] no-underline">
                <span className="relative mb-2.5 flex w-fit gap-4 before:absolute before:inset-x-1 before:top-1/2 before:border-t before:border-dashed before:border-[#8d8778]">
                  {path.books.map((id) => (
                    <i
                      key={id}
                      className="relative size-3 rounded-full"
                      style={{ background: bookById.get(id)!.section.color }}
                    />
                  ))}
                </span>
                <span className="text-lg font-semibold text-heading decoration-muted decoration-1 underline-offset-4 group-hover:underline">
                  {path.name}
                </span>
                <span className="mt-[0.2rem] block text-md text-muted">{path.about}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  );
}
