'use client';
// The library mind map: sections around the edge, their books gathered around them,
// and lines between books that connect. Picking a book lights up its connections
// and lists the reasons beside the map.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { bookById, books, links, sections, type Link, type LinkKind, type Section } from '@/lib/library';
import type { MapLayout } from '@/lib/libraryLayout';
import s from './LibraryMap.module.css';

const KINDS: { kind: LinkKind; name: string }[] = [
  { kind: 'opposing', name: 'Two sides of a subject' },
  { kind: 'idea', name: 'Shared ideas' },
  { kind: 'path', name: 'Reading paths' },
  { kind: 'author', name: 'Same author' },
];

const LENGTHS = {
  short: 'Short read',
  medium: 'Medium length',
  long: 'Long read',
  dip: 'One to dip into',
  reference: 'Reference book',
};

const NARROW = '(max-width: 640px)';
// Matches the breakpoint in the CSS where the panel moves under the map.
const STACKED = '(max-width: 960px)';
const LINE = 13;

type Pick = { type: 'book' | 'section'; id: string } | null;
type Point = { x: number; y: number };

const sectionByKey = new Map(sections.map((section) => [section.key, section]));
const linkKey = (link: Link) => `${link.from}|${link.to}`;
const linksOf = (id: string) => links.filter((l) => l.from === id || l.to === id);
const otherEnd = (link: Link, id: string) => (link.from === id ? link.to : link.from);
const shorten = (title: string) => (title.length > 32 ? `${title.slice(0, 30).trimEnd()}…` : title);

function watchNarrow(onChange: () => void) {
  const query = window.matchMedia(NARROW);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** A line that bends towards the middle of the map, so long links bundle together. */
function curve(a: Point, b: Point, map: MapLayout) {
  const bend = Math.min(0.55, Math.hypot(a.x - b.x, a.y - b.y) / 500);
  const x = ((a.x + b.x) / 2) * (1 - bend) + (map.width / 2) * bend;
  const y = ((a.y + b.y) / 2) * (1 - bend) + (map.height / 2) * bend;
  return `M${a.x},${a.y}Q${x.toFixed(1)},${y.toFixed(1)} ${b.x},${b.y}`;
}

type Box = { x: number; y: number; w: number; h: number };
const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Finds room for the titles of the lit books. A title that would cover something is left out. */
function placeTitles(ids: string[], picked: string | null, map: MapLayout) {
  const taken: Box[] = sections.map((section) => {
    const { x, y } = map.sections[section.key];
    const w = Math.max(...section.label.map((line) => line.length)) * 7.4;
    return { x: x - w / 2, y: y - section.label.length * 8, w, h: section.label.length * 16 };
  });
  ids.forEach((id) => {
    const { x, y, r } = map.books[id];
    taken.push({ x: x - r, y: y - r, w: r * 2, h: r * 2 });
  });

  return ids.flatMap((id) => {
    const { x, y, r } = map.books[id];
    const text = shorten(bookById.get(id)!.title);
    const w = text.length * 6.5;
    const h = 16;
    const spots: Box[] = [
      { x: x + r + 5, y: y - h / 2, w, h },
      { x: x - r - 5 - w, y: y - h / 2, w, h },
      { x: x - w / 2, y: y + r + 3, w, h },
      { x: x - w / 2, y: y - r - 3 - h, w, h },
    ].map((box) => ({ ...box, x: Math.max(4, Math.min(map.width - w - 4, box.x)) }));
    const clear = spots.find((spot) => !taken.some((box) => overlaps(spot, box)));
    const spot = clear ?? (id === picked ? spots[2] : undefined);
    if (!spot) return [];
    taken.push(spot);
    return [{ id, text, x: spot.x + w / 2, y: spot.y + 12 }];
  });
}

export default function LibraryMap({ wide, tall }: { wide: MapLayout; tall: MapLayout }) {
  const narrow = useSyncExternalStore(watchNarrow, () => window.matchMedia(NARROW).matches, () => false);
  const map = narrow ? tall : wide;

  const [picked, setPicked] = useState<Pick>(null);
  const [hovered, setHovered] = useState<Pick>(null);
  const [kind, setKind] = useState<LinkKind | null>(null);
  const [query, setQuery] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  /** On small screens the panel sits under the map: bring its top into view, with the map still showing. */
  function revealPanel() {
    if (!panel.current || !window.matchMedia(STACKED).matches) return;
    const top = panel.current.getBoundingClientRect().top;
    const wanted = window.innerHeight * 0.68;
    if (top > wanted || top < 0) window.scrollBy({ top: top - wanted, behavior: 'smooth' });
  }

  function pick(next: Pick) {
    setPicked(next);
    setHovered(null);
    setKind(null);
    setQuery('');
    panel.current?.scrollTo(0, 0);
    // The button that was clicked may be gone now, so keep keyboard users in the panel.
    panel.current?.focus({ preventScroll: true });
    if (next) requestAnimationFrame(revealPanel);
    // Keeps the address shareable: /library/#the-trial opens with that book picked.
    history.replaceState(null, '', next?.type === 'book' ? `#${next.id}` : window.location.pathname);
  }

  // Open on the book in the address, and let titles further down the page pick a book here.
  useEffect(() => {
    const show = (id: string) => {
      root.current?.scrollIntoView({ block: 'start' });
      pick({ type: 'book', id });
    };
    const fromAddress = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (bookById.has(id)) show(id);
    };
    const onClick = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      const id = (event.target as Element).closest<HTMLElement>('a[data-book]')?.dataset.book;
      if (!id) return;
      event.preventDefault();
      show(id);
    };
    fromAddress();
    window.addEventListener('hashchange', fromAddress);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('hashchange', fromAddress);
      document.removeEventListener('click', onClick);
    };
  }, []);

  /** The book or section name nearest the pointer, so small dots are easy to hit. */
  function nearest(event: React.PointerEvent | React.MouseEvent): Pick {
    const matrix = svg.current?.getScreenCTM();
    if (!matrix) return null;
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());

    let closest = { id: '', distance: Infinity };
    for (const book of books) {
      const { x, y, r } = map.books[book.id];
      const distance = Math.hypot(at.x - x, at.y - y) - r;
      if (distance < closest.distance) closest = { id: book.id, distance };
    }
    const book: Pick = { type: 'book', id: closest.id };
    if (closest.distance <= 0) return book;

    const section = sections.find(({ key, label }) => {
      const { x, y } = map.sections[key];
      const halfWidth = Math.max(...label.map((line) => line.length)) * 3.7;
      return Math.abs(at.x - x) < halfWidth && Math.abs(at.y - y) < label.length * 8 + 3;
    });
    if (section) return { type: 'section', id: section.key };

    return closest.distance < 20 / matrix.a ? book : null;
  }

  const active = hovered ?? picked;

  /** Which books and links stand out. Null means nothing is picked and all of them show. */
  const lit = useMemo(() => {
    if (active?.type === 'book') {
      const own = linksOf(active.id);
      return {
        links: new Set(own.map(linkKey)),
        books: new Set([active.id, ...own.map((l) => otherEnd(l, active.id))]),
      };
    }
    if (active?.type === 'section') {
      const inside = new Set(sectionByKey.get(active.id)!.books.map((b) => b.id));
      const own = links.filter((l) => inside.has(l.from) || inside.has(l.to));
      return { links: new Set(own.map(linkKey)), books: new Set([...inside, ...own.flatMap((l) => [l.from, l.to])]) };
    }
    if (kind) {
      const own = links.filter((l) => l.kind === kind);
      return { links: new Set(own.map(linkKey)), books: new Set(own.flatMap((l) => [l.from, l.to])) };
    }
    return null;
  }, [active, kind]);

  const titles = useMemo(
    () => (active?.type === 'book' && lit ? placeTitles([...lit.books], active.id, map) : []),
    [active, lit, map],
  );

  const words = query.trim().toLowerCase();
  const results = words.length > 1 ? books.filter((b) => `${b.title} ${b.author}`.toLowerCase().includes(words)) : null;

  function surprise() {
    const linked = books.filter((b) => b.id !== picked?.id && linksOf(b.id).some((l) => l.kind === 'idea'));
    pick({ type: 'book', id: linked[Math.floor(Math.random() * linked.length)].id });
  }

  return (
    <div
      className={s.root}
      ref={root}
      onKeyDown={(event) => {
        if (event.key === 'Escape') pick(null);
      }}
    >
      <div className={s.controls}>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Find a book or author"
          aria-label="Find a book or author"
          autoComplete="off"
        />
        <div className={s.kinds} role="group" aria-label="Highlight one type of connection">
          {KINDS.map((k) => (
            <button
              key={k.kind}
              type="button"
              aria-pressed={kind === k.kind && !picked}
              onClick={() => {
                const next = kind === k.kind ? null : k.kind;
                pick(null);
                setKind(next);
              }}
            >
              {k.name}
            </button>
          ))}
        </div>
      </div>

      <div className={s.stage} data-searching={results ? '' : undefined}>
        <svg
          ref={svg}
          className={s.map}
          viewBox={`0 0 ${map.width} ${map.height}`}
          role="img"
          aria-label={`Map of ${books.length} books in ${sections.length} sections, with ${links.length} connections between them. Every book is also listed further down the page.`}
          data-lit={lit ? '' : undefined}
          style={{ cursor: hovered ? 'pointer' : undefined }}
          onClick={(event) => pick(nearest(event))}
          onPointerMove={(event) => {
            if (event.pointerType !== 'mouse') return;
            const next = nearest(event);
            if (next?.id !== hovered?.id || next?.type !== hovered?.type) setHovered(next);
          }}
          onPointerLeave={() => setHovered(null)}
        >
          {sections.map((section) =>
            section.books.map((book) => {
              const from = map.sections[section.key];
              const to = map.books[book.id];
              return (
                <line
                  key={book.id}
                  className={s.branch}
                  data-on={lit?.books.has(book.id) ? '' : undefined}
                  stroke={section.color}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                />
              );
            }),
          )}
          {links.map((link) => (
            <path
              key={linkKey(link)}
              className={s.link}
              data-on={lit?.links.has(linkKey(link)) ? '' : undefined}
              d={curve(map.books[link.from], map.books[link.to], map)}
            />
          ))}
          {books.map((book) => (
            <circle
              key={book.id}
              className={s.book}
              data-on={lit?.books.has(book.id) ? '' : undefined}
              data-picked={active?.id === book.id ? '' : undefined}
              fill={book.section.color}
              cx={map.books[book.id].x}
              cy={map.books[book.id].y}
              r={map.books[book.id].r}
            />
          ))}
          {sections.map((section) => {
            const { x, y } = map.sections[section.key];
            const on = lit && section.books.some((b) => lit.books.has(b.id));
            return (
              <text key={section.key} className={s.section} data-on={on ? '' : undefined}>
                {section.label.map((line, i) => (
                  <tspan key={line} x={x} y={y + 4.5 + (i - (section.label.length - 1) / 2) * 15}>
                    {line}
                  </tspan>
                ))}
              </text>
            );
          })}
          {titles.map((title) => (
            <text
              key={title.id}
              className={s.title}
              data-picked={active?.id === title.id ? '' : undefined}
              x={title.x}
              y={title.y}
              fontSize={LINE}
            >
              {title.text}
            </text>
          ))}
        </svg>

        <div className={s.panel} ref={panel} tabIndex={-1}>
          {results ? (
            <>
              <h2>{results.length === 0 ? 'Not on my shelves' : `${results.length} found`}</h2>
              <ul>
                {results.map((book) => (
                  <Item key={book.id} id={book.id} note={book.author} onPick={pick} />
                ))}
              </ul>
            </>
          ) : picked?.type === 'book' ? (
            <BookDetails id={picked.id} onPick={pick} />
          ) : picked?.type === 'section' ? (
            <SectionDetails section={sectionByKey.get(picked.id)!} onPick={pick} />
          ) : kind ? (
            <KindDetails kind={kind} onPick={pick} />
          ) : (
            <>
              <h2>Pick a book</h2>
              <p>Each dot is a book, and bigger dots are longer books. A line joins two books that have something in common.</p>
              <p>Pick a dot to see what it connects to and why, or pick a section name to see that shelf.</p>
              <button type="button" className={s.action} onClick={surprise}>
                Surprise me
              </button>
            </>
          )}
          {!results && (picked || kind) && (
            <div className={s.actions}>
              <button type="button" className={s.action} onClick={surprise}>
                Surprise me
              </button>
              <button type="button" className={s.action} onClick={() => pick(null)}>
                Show the whole map
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

type OnPick = (next: Pick) => void;

function Item({ id, note, onPick }: { id: string; note?: string; onPick: OnPick }) {
  const book = bookById.get(id)!;
  return (
    <li>
      <button type="button" className={s.item} onClick={() => onPick({ type: 'book', id })}>
        <i style={{ background: book.section.color }} />
        <span>
          {book.title}
          {note && <small>{note}</small>}
        </span>
      </button>
    </li>
  );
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
      <button type="button" className={s.shelf} onClick={() => onPick({ type: 'section', id: book.section.key })}>
        <i style={{ background: book.section.color }} />
        {book.section.name}
      </button>
      <h2>{book.title}</h2>
      <p>
        {book.author && <>{book.author}. </>}
        {LENGTHS[book.length]}.
      </p>
      {own.length === 0 && <p>Nothing connects to this one yet.</p>}
      {KINDS.map(({ kind, name }) => {
        const group = own.filter((l) => l.kind === kind);
        if (group.length === 0) return null;
        return (
          <div key={kind}>
            <h3>{name}</h3>
            <ul>
              {group.map((link) => (
                <Item key={linkKey(link)} id={otherEnd(link, id)} note={reason(link)} onPick={onPick} />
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
          <Item key={book.id} id={book.id} note={book.author} onPick={onPick} />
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
          <Item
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
