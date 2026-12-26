import HomeBackLink from '@/components/HomeBackLink';
import PageHeader from '@/components/PageHeader';
import { layoutMap } from '@/components/mind-map/layout';
import Shell from '@/components/Shell';
import { pageMetadata, type PageMeta } from '@/lib/site';
import { bookById, books, links, mapSections, opposing, paths, sections, type Length } from './books';
import LibraryMap from './LibraryMap';

const page: PageMeta = {
  title: 'Library',
  path: '/library/',
  description: `The ${books.length} books on my shelves, drawn as a map of how they connect: shared ideas, opposing views, and orders to read them in.`,
};

export const metadata = pageMetadata(page);

const wideMap = layoutMap(mapSections, links, { width: 920, height: 690, margin: 70, letter: 7.6, dot: 1 });
const tallMap = layoutMap(mapSections, links, { width: 380, height: 690, margin: 46, letter: 5.9, dot: 0.68 });

// A spine's height and width, in pixels.
const SPINE: Record<Length, [number, number]> = {
  short: [30, 6],
  dip: [34, 7],
  medium: [38, 9],
  long: [46, 13],
  reference: [50, 15],
};

/** A book's title. Clicking it picks the book on the map. */
function BookLink({ id }: { id: string }) {
  return (
    <a href={`#${id}`} data-item={id} className="text-heading decoration-transparent hover:decoration-muted">
      {bookById.get(id)!.title}
    </a>
  );
}

type SectionProps = { id: string; title: string; intro: string; children: React.ReactNode };

function Section({ id, title, intro, children }: SectionProps) {
  return (
    <section className="mt-18" aria-labelledby={id}>
      <h2 id={id} className="text-xl font-medium text-heading">
        {title}
      </h2>
      <p className="mt-1 mb-8 text-md text-muted">{intro}</p>
      {children}
    </section>
  );
}

const columns = 'columns-[19rem_3] gap-x-12';
const group = 'break-inside-avoid pb-10 leading-[1.45]';
const groupName = 'text-lg font-semibold text-heading';
const about = 'mt-[0.2rem] text-md text-muted';

export default function LibraryPage() {
  return (
    <Shell page={page} wide>
      <HomeBackLink />
      <PageHeader title="Library">The {books.length} books on my shelves, and how they connect.</PageHeader>

      <LibraryMap wide={wideMap} tall={tallMap} />

      <Section id="paths-heading" title="Reading paths" intro="Each book makes the next one easier.">
        <div className={columns}>
          {paths.map((path) => (
            <div key={path.name} className={group}>
              <h3 className={groupName}>{path.name}</h3>
              <p className={about}>{path.about}</p>
              <ol className="mt-3 list-decimal pl-[1.4rem] marker:text-muted">
                {path.books.map((id) => (
                  <li key={id} className="py-[0.2rem]">
                    <BookLink id={id} />
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="opposing-heading"
        title="Two sides of a subject"
        intro="Books that are more interesting read back to back."
      >
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,24rem),1fr))] gap-x-12 gap-y-7 leading-[1.45]">
          {opposing.map(([a, b, why]) => (
            <li key={a + b}>
              <BookLink id={a} /> and <BookLink id={b} />
              <p className={about}>{why}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="shelves-heading" title="Every book, by shelf" intro="Thicker spines are longer books.">
        <div className={columns}>
          {sections.map((section) => (
            <div key={section.key} className={group}>
              <div className="mb-3 flex h-[52px] items-end gap-[2px] border-b-2 border-[#4a4a4a]" aria-hidden="true">
                {section.books.map((book) => {
                  const [height, width] = SPINE[book.length];
                  return (
                    <span
                      key={book.id}
                      className="rounded-t-[1px]"
                      style={{ height, width, background: section.color }}
                    />
                  );
                })}
              </div>
              <h3 className={groupName}>{section.name}</h3>
              <ul className="mt-3">
                {section.books.map((book) => (
                  <li key={book.id} className="py-[0.2rem]">
                    <BookLink id={book.id} />
                    {book.author && <span className="block text-sm text-muted">{book.author}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
    </Shell>
  );
}
