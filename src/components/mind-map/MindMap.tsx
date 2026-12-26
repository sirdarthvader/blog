'use client';
// A mind map: sections around the edge, their dots gathered around them, and lines between dots
// that connect. Picking a dot lights up its connections and explains them beside the map.
// The library and the writing map both use it, and bring their own words for the panel.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { MapLayout, MapLink, MapSection } from './layout';
import s from './MindMap.module.css';

const NARROW = '(max-width: 640px)';
// Matches the breakpoint in the CSS where the panel moves under the map.
const STACKED = '(max-width: 960px)';
const LINE = 13;

export type Pick = { type: 'item' | 'section'; id: string } | null;
export type OnPick = (next: Pick) => void;
/** A button that lights up some of the map. */
export type Highlight = { key: string; name: string; links: MapLink[]; items: string[] };
export type Found = { id: string; note?: string };

type Props = {
  sections: MapSection[];
  links: MapLink[];
  wide: MapLayout;
  tall: MapLayout;
  /** Describes the map to people who can't see it. */
  description: string;
  searchLabel: string;
  /** The dots that fit what was typed, in lower case. */
  search: (words: string) => Found[];
  nothingFound: string;
  highlights: Highlight[];
  /** Dots "Surprise me" can land on. */
  surprises: string[];
  /** Dots whose title the map leaves out, because the section's name already says it. */
  untitled?: string[];
  intro: React.ReactNode;
  itemDetails: (id: string, onPick: OnPick) => React.ReactNode;
  sectionDetails: (key: string, onPick: OnPick) => React.ReactNode;
  highlightDetails: (key: string, onPick: OnPick) => React.ReactNode;
};

type Point = { x: number; y: number };

export const linkKey = (link: MapLink) => `${link.from}|${link.to}`;
export const otherEnd = (link: MapLink, id: string) => (link.from === id ? link.to : link.from);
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

/** Finds room for the titles of the lit dots. A title that would cover something is left out. */
function placeTitles(ids: string[], untitled: string[], picked: string, map: MapLayout, sections: MapSection[]) {
  const titleOf = new Map(sections.flatMap((section) => section.items.map((item) => [item.id, item.title])));
  const taken: Box[] = sections.map((section) => {
    const { x, y } = map.sections[section.key];
    const w = Math.max(...section.label.map((line) => line.length)) * 7.4;
    return { x: x - w / 2, y: y - section.label.length * 8, w, h: section.label.length * 16 };
  });
  ids.forEach((id) => {
    const { x, y, r } = map.items[id];
    taken.push({ x: x - r, y: y - r, w: r * 2, h: r * 2 });
  });

  return ids.flatMap((id) => {
    if (untitled.includes(id)) return [];
    const { x, y, r } = map.items[id];
    const text = shorten(titleOf.get(id)!);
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

export default function MindMap(props: Props) {
  const { sections, links, wide, tall, highlights, surprises, untitled = [] } = props;
  const narrow = useSyncExternalStore(watchNarrow, () => window.matchMedia(NARROW).matches, () => false);
  const map = narrow ? tall : wide;

  const [picked, setPicked] = useState<Pick>(null);
  const [hovered, setHovered] = useState<Pick>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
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
    setHighlight(null);
    setQuery('');
    panel.current?.scrollTo(0, 0);
    // The button that was clicked may be gone now, so keep keyboard users in the panel.
    panel.current?.focus({ preventScroll: true });
    if (next) requestAnimationFrame(revealPanel);
    // Keeps the address shareable: /library/#the-trial opens with that dot picked.
    history.replaceState(null, '', next?.type === 'item' ? `#${next.id}` : window.location.pathname);
  }

  // Open on the dot in the address, and let titles further down the page pick a dot here.
  useEffect(() => {
    const show = (id: string) => {
      root.current?.scrollIntoView({ block: 'start' });
      pick({ type: 'item', id });
    };
    const fromAddress = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id in wide.items) show(id);
    };
    const onClick = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      const id = (event.target as Element).closest<HTMLElement>('a[data-item]')?.dataset.item;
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
  }, [wide]);

  /** The dot or section name nearest the pointer, so small dots are easy to hit. */
  function nearest(event: React.PointerEvent | React.MouseEvent): Pick {
    const matrix = svg.current?.getScreenCTM();
    if (!matrix) return null;
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());

    let closest = { id: '', distance: Infinity };
    for (const [id, { x, y, r }] of Object.entries(map.items)) {
      const distance = Math.hypot(at.x - x, at.y - y) - r;
      if (distance < closest.distance) closest = { id, distance };
    }
    const item: Pick = { type: 'item', id: closest.id };
    if (closest.distance <= 0) return item;

    const section = sections.find(({ key, label }) => {
      const { x, y } = map.sections[key];
      const halfWidth = Math.max(...label.map((line) => line.length)) * 3.7;
      return Math.abs(at.x - x) < halfWidth && Math.abs(at.y - y) < label.length * 8 + 3;
    });
    if (section) return { type: 'section', id: section.key };

    return closest.distance < 20 / matrix.a ? item : null;
  }

  const active = hovered ?? picked;

  /** Which dots and links stand out. Null means nothing is picked and all of them show. */
  const lit = useMemo(() => {
    const light = (own: MapLink[], items: string[]) => ({
      links: new Set(own.map(linkKey)),
      items: new Set([...items, ...own.flatMap((l) => [l.from, l.to])]),
    });
    if (active?.type === 'item') {
      return light(links.filter((l) => l.from === active.id || l.to === active.id), [active.id]);
    }
    if (active?.type === 'section') {
      const inside = sections.find((section) => section.key === active.id)!.items.map((item) => item.id);
      return light(links.filter((l) => inside.includes(l.from) || inside.includes(l.to)), inside);
    }
    const chosen = highlights.find((item) => item.key === highlight);
    return chosen ? light(chosen.links, chosen.items) : null;
  }, [active, highlight, highlights, links, sections]);

  const titles =
    active?.type === 'item' && lit
      ? placeTitles([...lit.items], untitled, active.id, map, sections)
      : [];

  const words = query.trim().toLowerCase();
  const results = words.length > 1 ? props.search(words) : null;
  const itemOf = (id: string) => sections.flatMap((section) => section.items).find((item) => item.id === id)!;

  function surprise() {
    const others = surprises.filter((id) => id !== picked?.id);
    pick({ type: 'item', id: others[Math.floor(Math.random() * others.length)] });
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
          placeholder={props.searchLabel}
          aria-label={props.searchLabel}
          autoComplete="off"
        />
        <div className={s.kinds} role="group" aria-label="Highlight part of the map">
          {highlights.map(({ key, name }) => (
            <button
              key={key}
              type="button"
              aria-pressed={highlight === key && !picked}
              onClick={() => {
                const next = highlight === key ? null : key;
                pick(null);
                setHighlight(next);
              }}
            >
              {name}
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
          aria-label={props.description}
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
            section.items.map((item) => {
              const from = map.sections[section.key];
              const to = map.items[item.id];
              return (
                <line
                  key={item.id}
                  className={s.branch}
                  data-on={lit?.items.has(item.id) ? '' : undefined}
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
              d={curve(map.items[link.from], map.items[link.to], map)}
            />
          ))}
          {sections.map((section) =>
            section.items.map(({ id }) => (
              <circle
                key={id}
                className={s.dot}
                data-on={lit?.items.has(id) ? '' : undefined}
                data-picked={active?.id === id ? '' : undefined}
                fill={section.color}
                cx={map.items[id].x}
                cy={map.items[id].y}
                r={map.items[id].r}
              />
            )),
          )}
          {sections.map((section) => {
            const { x, y } = map.sections[section.key];
            const on = lit && section.items.some((item) => lit.items.has(item.id));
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
              <h2>{results.length === 0 ? props.nothingFound : `${results.length} found`}</h2>
              <ul>
                {results.map(({ id, note }) => (
                  <Item
                    key={id}
                    id={id}
                    title={itemOf(id).title}
                    color={sections.find((section) => section.items.some((item) => item.id === id))!.color}
                    note={note}
                    onPick={pick}
                  />
                ))}
              </ul>
            </>
          ) : picked?.type === 'item' ? (
            props.itemDetails(picked.id, pick)
          ) : picked?.type === 'section' ? (
            props.sectionDetails(picked.id, pick)
          ) : highlight ? (
            props.highlightDetails(highlight, pick)
          ) : (
            <>
              {props.intro}
              <button type="button" className={s.action} onClick={surprise}>
                Surprise me
              </button>
            </>
          )}
          {!results && (picked || highlight) && (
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

/** A dot in one of the panel's lists. */
export function Item(props: { id: string; title: string; color: string; note?: string; onPick: OnPick }) {
  return (
    <li>
      <button type="button" className={s.item} onClick={() => props.onPick({ type: 'item', id: props.id })}>
        <i style={{ background: props.color }} />
        <span>
          {props.title}
          {props.note && <small>{props.note}</small>}
        </span>
      </button>
    </li>
  );
}

/** The section a dot belongs to, above its title in the panel. */
export function SectionLink({ section, onPick }: { section: { key: string; name: string; color: string }; onPick: OnPick }) {
  return (
    <button type="button" className={s.shelf} onClick={() => onPick({ type: 'section', id: section.key })}>
      <i style={{ background: section.color }} />
      {section.name}
    </button>
  );
}
