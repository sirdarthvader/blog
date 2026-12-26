'use client';
// The library's mind map: a dot for each book, and what the panel says about it.
import type { MapLayout } from '@/components/mind-map/layout';
import MindMap, { Item, linkKey, otherEnd, SectionLink, type OnPick } from '@/components/mind-map/MindMap';
import { bookById, books, LENGTHS, links, mapSections, notes, paths, sections, type Link, type LinkKind, type Section } from './books';

const KINDS: { kind: LinkKind; name: string }[] = [
  { kind: 'opposing', name: 'Two sides of a subject' },
  { kind: 'idea', name: 'Shared ideas' },
  { kind: 'path', name: 'Reading paths' },
  { kind: 'author', name: 'Same author' },
];

const linksOf = (id: string) => links.filter((l) => l.from === id || l.to === id);

const highlights = KINDS.map(({ kind, name }) => ({
  key: kind,
  name,
  links: links.filter((l) => l.kind === kind),
  items: [],
}));
const routes = paths.map((path) => ({ key: path.name, stops: path.books }));
const surprises = books.filter((b) => linksOf(b.id).some((l) => l.kind === 'idea')).map((b) => b.id);
const search = (words: string) =>
  books
    .filter((b) => `${b.title} ${b.author}`.toLowerCase().includes(words))
    .map((b) => ({ id: b.id, note: b.author }));

export default function LibraryMap({ wide, tall }: { wide: MapLayout; tall: MapLayout }) {
  return (
    <MindMap
      sections={mapSections}
      links={links}
      wide={wide}
      tall={tall}
      description={`Map of ${books.length} books in ${sections.length} sections, with ${links.length} connections between them. Every book is also on the shelves further down the page.`}
      searchLabel="Find a book or author"
      search={search}
      nothingFound="Not on my shelves"
      highlights={highlights}
      surprises={surprises}
      intro={
        <>
          <h2>Pick a book</h2>
          <p>Each dot is a book, and bigger dots are longer books. A line joins two books that have something in common.</p>
          <p>Pick a dot to see what it connects to and why, or pick a section name to see that shelf.</p>
          <p>Not sure where to start? Reading paths, above, walk you through a few books in a good order.</p>
        </>
      }
      itemDetails={(id, onPick) => <BookDetails id={id} onPick={onPick} />}
      sectionDetails={(key, onPick) => (
        <SectionDetails section={sections.find((section) => section.key === key)!} onPick={onPick} />
      )}
      highlightDetails={(kind, onPick) =>
        kind === 'path' ? <PathList onPick={onPick} /> : <KindDetails kind={kind as LinkKind} onPick={onPick} />
      }
      routes={routes}
      routeDetails={(name, step, onStep, onPick) => <PathDetails name={name} step={step} onStep={onStep} onPick={onPick} />}
    />
  );
}

function BookItem({ id, note, onPick }: { id: string; note?: string; onPick: OnPick }) {
  const book = bookById.get(id)!;
  return <Item id={id} title={book.title} color={book.section.color} note={note} onPick={onPick} />;
}

function BookDetails({ id, onPick }: { id: string; onPick: OnPick }) {
  const book = bookById.get(id)!;
  const own = linksOf(id);
  const reason = (link: Link) => {
    if (link.kind === 'author') return bookById.get(otherEnd(link, id))!.author;
    if (link.kind === 'path') return `${link.from === id ? 'Read after this' : 'Read before this'} in “${link.why}”`;
    return link.why;
  };

  return (
    <>
      <SectionLink section={book.section} onPick={onPick} />
      <h2>{book.title}</h2>
      <p>
        {book.author && <>{book.author}. </>}
        {LENGTHS[book.length]}.
      </p>
      {notes[id] && <p className="border-l-2 border-[#f8dc48] pl-3 text-heading">{notes[id]}</p>}
      {own.length === 0 && <p>Nothing connects to this one yet.</p>}
      {KINDS.map(({ kind, name }) => {
        const group = own.filter((l) => l.kind === kind);
        if (group.length === 0) return null;
        return (
          <div key={kind}>
            <h3>{name}</h3>
            <ul>
              {group.map((link) => (
                <BookItem key={linkKey(link)} id={otherEnd(link, id)} note={reason(link)} onPick={onPick} />
              ))}
            </ul>
          </div>
        );
      })}
    </>
  );
}

function SectionDetails({ section, onPick }: { section: Section; onPick: OnPick }) {
  const inside = new Set(section.books.map((b) => b.id));
  const reach = new Map<string, number>();
  links
    .filter((l) => inside.has(l.from) !== inside.has(l.to))
    .forEach((l) => {
      const other = bookById.get(inside.has(l.from) ? l.to : l.from)!.section.name;
      reach.set(other, (reach.get(other) ?? 0) + 1);
    });
  const closest = [...reach].sort((a, b) => b[1] - a[1]).slice(0, 3);

  return (
    <>
      <h2>{section.name}</h2>
      <p>
        {section.books.length} books.
        {closest.length > 0 && <> Connects most to {closest.map(([name]) => name).join(', ')}.</>}
      </p>
      <ul>
        {section.books.map((book) => (
          <BookItem key={book.id} id={book.id} note={book.author} onPick={onPick} />
        ))}
      </ul>
    </>
  );
}

function KindDetails({ kind, onPick }: { kind: LinkKind; onPick: OnPick }) {
  const own = links.filter((l) => l.kind === kind);
  return (
    <>
      <h2>{KINDS.find((k) => k.kind === kind)!.name}</h2>
      <p>{own.length} connections, lit up on the map.</p>
      <ul>
        {own.map((link) => (
          <BookItem
            key={linkKey(link)}
            id={link.from}
            note={`with ${bookById.get(link.to)!.title}${link.why ? `. ${link.why}` : ''}`}
            onPick={onPick}
          />
        ))}
      </ul>
    </>
  );
}

function PathList({ onPick }: { onPick: OnPick }) {
  return (
    <>
      <h2>Reading paths</h2>
      <p>Pick one and walk it on the map, a book at a time.</p>
      <ul>
        {paths.map((path) => (
          <li key={path.name}>
            <button type="button" className="group w-full py-2 text-left" onClick={() => onPick({ type: 'route', id: path.name })}>
              <span className="text-heading decoration-muted underline-offset-3 group-hover:underline">{path.name}</span>
              <span className="block text-sm text-muted">{path.about}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

type PathProps = { name: string; step: number; onStep: (step: number) => void; onPick: OnPick };

function PathDetails({ name, step, onStep, onPick }: PathProps) {
  const path = paths.find((item) => item.name === name)!;
  const last = step === path.books.length - 1;
  const move = 'min-h-10 underline decoration-[#777] underline-offset-3 disabled:no-underline disabled:opacity-40';

  return (
    <>
      <button type="button" className="mb-1 text-md" onClick={() => onPick({ type: 'highlight', id: 'path' })}>
        ← All reading paths
      </button>
      <h2>{path.name}</h2>
      <p>{path.about}</p>
      <div className="mt-2 flex gap-6">
        <button type="button" className={`${move} text-heading`} onClick={() => onStep(last ? 0 : step + 1)}>
          {last ? 'Start again' : 'Next book'}
        </button>
        <button type="button" className={move} disabled={step === 0} onClick={() => onStep(step - 1)}>
          Back
        </button>
      </div>
      <ol className="mt-3">
        {path.books.map((id, i) => {
          const book = bookById.get(id)!;
          return (
            <li key={id}>
              <button
                type="button"
                aria-current={i === step ? 'step' : undefined}
                className="flex w-full gap-3 py-1 text-left"
                onClick={() => onStep(i)}
              >
                <i
                  className="mt-[0.4rem] size-[0.65rem] shrink-0 rounded-full border-2"
                  style={{ borderColor: book.section.color, background: i <= step ? book.section.color : undefined }}
                />
                <span className={i === step ? 'font-semibold text-heading' : i < step ? 'text-heading' : 'text-muted'}>
                  {book.title}
                  {i === step && (
                    <span className="block text-sm font-normal text-muted">
                      {book.author}. {LENGTHS[book.length]}.
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="sr-only" aria-live="polite">
        Book {step + 1} of {path.books.length}: {bookById.get(path.books[step])!.title}
      </p>
    </>
  );
}
