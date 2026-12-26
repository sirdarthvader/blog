import HomeBackLink from '@/components/HomeBackLink';
import LibraryMap from '@/components/LibraryMap';
import PageHeader from '@/components/PageHeader';
import Shell from '@/components/Shell';
import { bookById, books, opposing, paths, sections, type Length } from '@/lib/library';
import { layoutMap } from '@/lib/libraryLayout';
import { pageMetadata, type PageMeta } from '@/lib/site';
import s from './library.module.css';

const page: PageMeta = {
  title: 'Library',
  path: '/library/',
  description: `The ${books.length} books on my shelves, drawn as a map of how they connect: shared ideas, opposing views, and orders to read them in.`,
};

export const metadata = pageMetadata(page);

const wideMap = layoutMap({ width: 920, height: 690, margin: 70, letter: 7.6, dot: 1 });
const tallMap = layoutMap({ width: 380, height: 690, margin: 46, letter: 5.9, dot: 0.68 });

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
    <a href={`#${id}`} data-book={id}>
      {bookById.get(id)!.title}
    </a>
  );
}

export default function LibraryPage() {
  return (
    <Shell page={page} wide>
      <HomeBackLink />
      <PageHeader title="Library">The {books.length} books on my shelves, and how they connect.</PageHeader>

      <LibraryMap wide={wideMap} tall={tallMap} />

      <section className={s.block} aria-labelledby="paths-heading">
        <h2 id="paths-heading">Reading paths</h2>
        <p className={s.intro}>Each book makes the next one easier.</p>
        <div className={s.columns}>
          {paths.map((path) => (
            <div key={path.name} className={s.group}>
              <h3>{path.name}</h3>
              <p>{path.about}</p>
              <ol>
                {path.books.map((id) => (
                  <li key={id}>
                    <BookLink id={id} />
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section className={s.block} aria-labelledby="opposing-heading">
        <h2 id="opposing-heading">Two sides of a subject</h2>
        <p className={s.intro}>Books that are more interesting read back to back.</p>
        <ul className={s.pairs}>
          {opposing.map(([a, b, why]) => (
            <li key={a + b}>
              <BookLink id={a} /> and <BookLink id={b} />
              <p>{why}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.block} aria-labelledby="shelves-heading">
        <h2 id="shelves-heading">Every book, by shelf</h2>
        <p className={s.intro}>Thicker spines are longer books.</p>
        <div className={s.columns}>
          {sections.map((section) => (
            <div key={section.key} className={s.group}>
              <div className={s.spines} aria-hidden="true">
                {section.books.map((book) => {
                  const [height, width] = SPINE[book.length];
                  return <span key={book.id} style={{ height, width, background: section.color }} />;
                })}
              </div>
              <h3>{section.name}</h3>
              <ul>
                {section.books.map((book) => (
                  <li key={book.id}>
                    <BookLink id={book.id} />
                    {book.author && <span>{book.author}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  );
}
