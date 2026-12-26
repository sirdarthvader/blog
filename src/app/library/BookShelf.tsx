'use client';
// The books as a shelf of spines. Picking one lifts it out and opens it under its own shelf.
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { otherEnd } from '@/components/mind-map/MindMap';
import { bookById, LENGTHS, links, moods, notes, sections, type Length, type ShelvedBook } from './books';
import s from './BookShelf.module.css';

// A spine's height and width, in pixels. Longer books are thicker.
const SPINE: Record<Length, [number, number]> = {
  short: [152, 22],
  dip: [160, 25],
  medium: [172, 29],
  long: [186, 40],
  reference: [194, 46],
};

/** The same number for the same words, so a book looks the same on every visit. */
const hash = (text: string) => [...text].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)!) % 9973, 7);

/** Books by one author share a height and a cloth, so sets look like sets. */
function look(book: ShelvedBook) {
  const [base, thickness] = SPINE[book.length];
  const set = hash(book.author);
  const title = book.title.replace(/ \(.*\)$/, '');
  const height = base + (set % 5) * 4;
  const twoLines = title.length * 7.8 > height - 26;
  const width = twoLines ? Math.max(title.length > 45 ? 52 : 38, thickness) : thickness;
  const authorFits = !twoLines && book.author !== '' && title.length * 7 + book.author.length * 5.6 + 40 < height;
  return { title, height, width, cloth: set % 3, bands: set % 4 === 0, authorFits };
}

const colors = (book: ShelvedBook) => ({ '--shelf': book.section.color }) as React.CSSProperties;

// The first few books of a section stay together, so there's room for the section's name under them.
// So do the last two, so the last one never ends up alone on the next shelf.
const chunks = sections.flatMap((section) => {
  const shelved = section.books.map((book) => bookById.get(book.id)!);
  const middle = shelved.slice(3, -2).map((book) => [book]);
  return [shelved.slice(0, 3), ...middle, shelved.slice(Math.max(3, shelved.length - 2))].filter((group) => group.length > 0).map((group, i, all) => ({
    section,
    books: group,
    isFirst: i === 0,
    isLast: i === all.length - 1,
    leans: i === all.length - 1 && hash(section.key) % 2 === 0,
  }));
});

export default function BookShelf() {
  // `row` is the last chunk on the picked book's shelf: the open book goes right after it.
  const [open, setOpen] = useState<{ id: string; row: number } | null>(null);
  // The chosen mood, and which of its books is suggested.
  const [mood, setMood] = useState<{ index: number; at: number } | null>(null);
  const suggestion = useRef<HTMLDivElement>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  /** Where the clicked spine was on screen, to keep it there when another book closes above it. */
  const held = useRef<number | null>(null);

  const spineOf = (id: string) => shelf.current!.querySelector<HTMLElement>(`[data-spine="${id}"]`)!;

  /** The last chunk that sits on the same shelf as this book. */
  function rowOf(id: string) {
    const all = [...shelf.current!.querySelectorAll<HTMLElement>('[data-chunk]')];
    const top = spineOf(id).closest<HTMLElement>('[data-chunk]')!.offsetTop;
    return all.findLastIndex((chunk) => chunk.offsetTop === top);
  }

  function pick(id: string | null, from: 'spine' | 'card') {
    if (id === null) {
      const last = open!.id;
      setOpen(null);
      spineOf(last).focus({ preventScroll: true });
      return;
    }
    held.current = from === 'spine' ? spineOf(id).getBoundingClientRect().top : null;
    setOpen({ id, row: rowOf(id) });
    if (from === 'card') spineOf(id).focus({ preventScroll: true });
  }

  // The moods can sit at the bottom of the screen, with the suggestion below it.
  useEffect(() => {
    if (mood) suggestion.current!.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [mood]);

  useLayoutEffect(() => {
    if (!open) return;
    const spine = shelf.current!.querySelector<HTMLElement>(`[data-spine="${open.id}"]`)!;
    if (held.current !== null) window.scrollBy({ top: spine.getBoundingClientRect().top - held.current, behavior: 'instant' });
    held.current = null;
    // Then bring the spine and the open book into view, if they aren't already.
    const top = spine.getBoundingClientRect().top - 24;
    const bottom = card.current!.getBoundingClientRect().bottom + 24 - window.innerHeight;
    if (top < 0 || bottom > 0) window.scrollBy({ top: top < 0 ? top : Math.min(top, bottom), behavior: 'smooth' });
  }, [open]);

  // The shelves break in other places when the page changes width.
  const id = open?.id;
  useEffect(() => {
    if (!id) return;
    let width = shelf.current!.clientWidth;
    const observer = new ResizeObserver(() => {
      if (!shelf.current || !card.current || shelf.current.clientWidth === width) return;
      width = shelf.current.clientWidth;
      card.current.style.display = 'none';
      const row = rowOf(id);
      card.current.style.display = '';
      setOpen((now) => (now && now.row !== row ? { ...now, row } : now));
    });
    observer.observe(shelf.current!);
    return () => observer.disconnect();
  }, [id]);

  const fits = mood && moods[mood.index].books;
  const suggested = fits && fits[mood.at];

  return (
    <>
      <div className="mb-8">
        <p id="mood" className="text-heading">
          What are you in the mood for?
        </p>
        <div className="flex flex-wrap gap-x-5" role="group" aria-labelledby="mood">
          {moods.map(({ name, books }, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={mood?.index === index}
              className="min-h-10 cursor-pointer text-md text-muted decoration-[#f8dc48] decoration-2 underline-offset-5 hover:text-heading aria-pressed:text-heading aria-pressed:underline"
              onClick={() => {
                setOpen(null);
                setMood(mood?.index === index ? null : { index, at: Math.floor(Math.random() * books.length) });
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div aria-live="polite" ref={suggestion} className="scroll-my-8">
          {suggested && (
            <Suggestion
              key={suggested[0]}
              book={bookById.get(suggested[0])!}
              why={suggested[1]}
              onNext={() => setMood({ ...mood, at: (mood.at + 1) % fits.length })}
              onTake={() => pick(suggested[0], 'card')}
            />
          )}
        </div>
      </div>

      <div
        className={s.shelf}
        ref={shelf}
        data-mood={mood ? '' : undefined}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) pick(null, 'card');
        }}
      >
        {chunks.map((chunk, i) => (
          <Fragment key={chunk.books[0].id}>
            <div className={s.chunk} data-chunk style={{ order: i * 2 }} data-last={chunk.isLast ? '' : undefined} data-leans={chunk.leans ? '' : undefined}>
              {chunk.books.map((book) => {
                const { title, height, width, cloth, bands, authorFits } = look(book);
                const isOpen = open?.id === book.id;
                return (
                  <button
                    key={book.id}
                    type="button"
                    className={s.spine}
                    data-spine={book.id}
                    data-cloth={cloth}
                    data-bands={bands ? '' : undefined}
                    data-noted={notes[book.id] ? '' : undefined}
                    data-fits={fits?.some(([id]) => id === book.id) ? '' : undefined}
                    aria-expanded={isOpen}
                    aria-label={book.author ? `${book.title}, ${book.author}` : book.title}
                    style={{ ...colors(book), height, width }}
                    onClick={() => (isOpen ? pick(null, 'spine') : pick(book.id, 'spine'))}
                  >
                    <span className={s.title}>{title}</span>
                    {authorFits && <span className={s.author}>{book.author}</span>}
                  </button>
                );
              })}
              {chunk.isFirst && <h3 className={s.label}>{chunk.section.label.join(' ')}</h3>}
            </div>
            {open && chunk.books.some((book) => book.id === open.id) && (
              <div className={s.card} ref={card} style={{ order: open.row * 2 + 1 }}>
                <OpenBook key={open.id} book={bookById.get(open.id)!} onPick={(next) => pick(next, 'card')} />
              </div>
            )}
          </Fragment>
        ))}
      </div>
    </>
  );
}

function Cover({ book }: { book: ShelvedBook }) {
  return (
    <div className={s.cover} style={colors(book)} data-cloth={look(book).cloth} aria-hidden="true">
      <span>{book.title}</span>
      <small>{book.author}</small>
    </div>
  );
}

function Note({ id }: { id: string }) {
  return notes[id] ? <p className="mt-3 border-l-2 border-[#f8dc48] pl-3 text-heading">{notes[id]}</p> : null;
}

const action = 'min-h-10 cursor-pointer underline decoration-[#777] underline-offset-3';

type SuggestionProps = { book: ShelvedBook; why: string; onNext: () => void; onTake: () => void };

function Suggestion({ book, why, onNext, onTake }: SuggestionProps) {
  return (
    <div className={`${s.open} mt-5`}>
      <Cover book={book} />
      <div className="min-w-0 flex-1">
        <h3 className="text-xl font-medium text-balance text-heading">{book.title}</h3>
        <p className="mt-1 text-md text-muted">
          {book.author}. {LENGTHS[book.length]}.
        </p>
        <p className="mt-3 max-w-[34rem]">{why}</p>
        <Note id={book.id} />
        <div className="mt-2 flex flex-wrap gap-x-6 text-md">
          <button type="button" className={`${action} text-heading`} onClick={onNext}>
            Another one
          </button>
          <button type="button" className={action} onClick={onTake}>
            Find it on the shelf
          </button>
        </div>
      </div>
    </div>
  );
}

function OpenBook({ book, onPick }: { book: ShelvedBook; onPick: (id: string | null) => void }) {
  const own = links.filter((link) => link.from === book.id || link.to === book.id);
  const why = (link: (typeof links)[number]) => {
    if (link.kind === 'author') return `Also by ${bookById.get(otherEnd(link, book.id))!.author}`;
    if (link.kind === 'path') return `${link.from === book.id ? 'Next' : 'Before this'} in “${link.why}”`;
    return link.why;
  };

  return (
    <div className={s.open}>
      <Cover book={book} />
      <div className="min-w-0 flex-1">
        <h4 className="text-xl font-medium text-balance text-heading">{book.title}</h4>
        <p className="mt-1 text-md text-muted">
          {book.author && `${book.author}. `}
          {LENGTHS[book.length]}, from {book.section.name}.
        </p>
        <Note id={book.id} />
        {own.length > 0 && (
          <ul className="mt-4 gap-x-10 sm:columns-2">
            {own.map((link) => {
              const other = bookById.get(otherEnd(link, book.id))!;
              return (
                <li key={other.id} className="break-inside-avoid pb-3 leading-[1.4]">
                  <button type="button" className="group flex gap-2.5 text-left" onClick={() => onPick(other.id)}>
                    <i className="mt-[0.45rem] size-2.5 shrink-0 rounded-[1px]" style={{ background: other.section.color }} />
                    <span>
                      <span className="text-heading decoration-muted underline-offset-3 group-hover:underline">{other.title}</span>
                      <span className="block text-sm text-muted">{why(link)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-3 flex flex-wrap gap-x-6 text-md">
          <a href={`#${book.id}`} data-item={book.id}>
            See it on the map
          </a>
          <button type="button" className="underline decoration-[#777] underline-offset-3" onClick={() => onPick(null)}>
            Put it back
          </button>
        </p>
      </div>
    </div>
  );
}
