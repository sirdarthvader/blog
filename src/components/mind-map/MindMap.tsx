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

export type Pick = { type: 'item' | 'section' | 'route'; id: string } | null;
export type OnPick = (next: Pick | { type: 'highlight'; id: string }) => void;
/** A button that lights up some of the map. */
export type Highlight = { key: string; name: string; links: MapLink[]; items: string[] };
/** Dots to visit in order. The map draws the way from one to the next. */
export type Route = { key: string; stops: string[] };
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
  routes?: Route[];
  /** `step` is the stop you're at, and `onStep` moves to another one. */
  routeDetails?: (key: string, step: number, onStep: (step: number) => void, onPick: OnPick) => React.ReactNode;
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

/** The part of the map on show. `zoom` 1 is all of it. */
type View = { x: number; y: number; zoom: number };

/** Moves in on a route. One that's too spread out to see up close is followed from stop to stop. */
function viewOf(stops: string[] | null, step: number, map: MapLayout): View {
  if (!stops) return { x: 0, y: 0, zoom: 1 };
  const around = (ids: string[]): View => {
    const xs = ids.map((id) => map.items[id].x);
    const ys = ids.map((id) => map.items[id].y);
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    // Leaves room around the dots for their titles.
    const zoom = Math.max(1, Math.min(3, map.width / (right - left + 170), map.height / (bottom - top + 90)));
    const place = (middle: number, size: number) => Math.max(0, Math.min(size - size / zoom, middle - size / zoom / 2));
    return { x: place((left + right) / 2, map.width), y: place((top + bottom) / 2, map.height), zoom };
  };
  const whole = around(stops);
  return whole.zoom >= 1.8 ? whole : around(stops.slice(Math.max(0, step - 1), step + 2));
}

type Box = { x: number; y: number; w: number; h: number };
const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Finds room for the titles of the lit dots. A title that would cover something is left out. */
function placeTitles(ids: string[], untitled: string[], picked: string, map: MapLayout, sections: MapSection[], view: View) {
  // Text stays the same size on screen, so it takes up less of the map when zoomed in.
  const k = 1 / view.zoom;
  const titleOf = new Map(sections.flatMap((section) => section.items.map((item) => [item.id, item.title])));
  const taken: Box[] = sections.map((section) => {
    const { x, y } = map.sections[section.key];
    const w = Math.max(...section.label.map((line) => line.length)) * 7.4 * k;
    return { x: x - w / 2, y: y - section.label.length * 8 * k, w, h: section.label.length * 16 * k };
  });
  ids.forEach((id) => {
    const { x, y, r } = map.items[id];
    taken.push({ x: x - r, y: y - r, w: r * 2, h: r * 2 });
  });

  return ids.flatMap((id) => {
    if (untitled.includes(id)) return [];
    const { x, y, r } = map.items[id];
    const text = shorten(titleOf.get(id)!);
    const w = text.length * 6.5 * k;
    const h = 16 * k;
    const spots: Box[] = [
      { x: x + r + 5 * k, y: y - h / 2, w, h },
      { x: x - r - 5 * k - w, y: y - h / 2, w, h },
      { x: x - w / 2, y: y + r + 3 * k, w, h },
      { x: x - w / 2, y: y - r - 3 * k - h, w, h },
    ].map((box) => ({ ...box, x: Math.max(view.x + 4 * k, Math.min(view.x + (map.width - 4) * k - w, box.x)) }));
    const clear = spots.find((spot) => !taken.some((box) => overlaps(spot, box)));
    const spot = clear ?? (id === picked ? spots[2] : undefined);
    if (!spot) return [];
    taken.push(spot);
    return [{ id, text, x: spot.x + w / 2, y: spot.y + 12 * k }];
  });
}

export default function MindMap(props: Props) {
  const { sections, links, wide, tall, highlights, surprises, untitled = [], routes = [] } = props;
  const narrow = useSyncExternalStore(watchNarrow, () => window.matchMedia(NARROW).matches, () => false);
  const map = narrow ? tall : wide;

  const [picked, setPicked] = useState<Pick>(null);
  const [hovered, setHovered] = useState<Pick>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const drawing = useRef<SVGGElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  /** On small screens the panel sits under the map: bring its top into view, with the map still showing. */
  function revealPanel() {
    if (!panel.current || !window.matchMedia(STACKED).matches) return;
    const top = panel.current.getBoundingClientRect().top;
    const wanted = window.innerHeight * 0.68;
    if (top > wanted || top < 0) window.scrollBy({ top: top - wanted, behavior: 'smooth' });
  }

  const pick: OnPick = (next) => {
    setPicked(next?.type === 'highlight' ? null : next);
    setHighlight(next?.type === 'highlight' ? next.id : null);
    setHovered(null);
    setStep(0);
    setQuery('');
    panel.current?.scrollTo(0, 0);
    // The button that was clicked may be gone now, so keep keyboard users in the panel.
    panel.current?.focus({ preventScroll: true });
    if (next) requestAnimationFrame(revealPanel);
    // Keeps the address shareable: /library/#the-trial opens with that dot picked.
    history.replaceState(null, '', next?.type === 'item' ? `#${next.id}` : window.location.pathname);
  };

  // Open on the dot in the address, and let links further down the page pick a dot or a route here.
  useEffect(() => {
    const show = (id: string, type: 'item' | 'route' = 'item') => {
      root.current?.scrollIntoView({ block: 'start' });
      pick({ type, id });
    };
    const fromAddress = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id in wide.items) show(id);
    };
    const onClick = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      const { item, route } = (event.target as Element).closest<HTMLElement>('a[data-item], a[data-route]')?.dataset ?? {};
      if (!item && !route) return;
      event.preventDefault();
      if (item) show(item);
      else show(route!, 'route');
    };
    fromAddress();
    window.addEventListener('hashchange', fromAddress);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('hashchange', fromAddress);
      document.removeEventListener('click', onClick);
    };
  }, [wide]);

  // Keeps the stop you're at in sight when a route is longer than the panel.
  useEffect(() => {
    const stop = panel.current?.querySelector('[aria-current="step"]');
    if (!stop) return;
    const hidden = stop.getBoundingClientRect().bottom - panel.current!.getBoundingClientRect().bottom;
    if (hidden > 0) panel.current!.scrollTop += hidden + 8;
  }, [picked, step]);

  /** The dot or section name nearest the pointer, so small dots are easy to hit. */
  function nearest(event: React.PointerEvent | React.MouseEvent): Pick {
    const matrix = drawing.current?.getScreenCTM();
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

  const stops = picked?.type === 'route' ? routes.find((route) => route.key === picked.id)!.stops : null;
  // A route stays on the map while the pointer moves over other dots.
  const active = stops ? picked : (hovered ?? picked);
  const view = viewOf(stops, step, map);
  const k = 1 / view.zoom;
  /** The dot with a ring around it. */
  const current = stops ? stops[step] : active?.type === 'item' ? active.id : null;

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
    if (stops) return light([], stops);
    const chosen = highlights.find((item) => item.key === highlight);
    return chosen ? light(chosen.links, chosen.items) : null;
  }, [active, stops, highlight, highlights, links, sections]);

  const titles =
    current && lit
      ? placeTitles([...new Set([current, ...(stops?.slice(step) ?? []), ...lit.items])], untitled, current, map, sections, view)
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
              onClick={() => pick(highlight === key ? null : { type: 'highlight', id: key })}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className={s.stage} data-searching={results ? '' : undefined}>
        <svg
          className={s.map}
          viewBox={`0 0 ${map.width} ${map.height}`}
          role="img"
          aria-label={props.description}
          data-lit={lit ? '' : undefined}
          style={{ cursor: hovered ? 'pointer' : undefined }}
          onClick={(event) => {
            const next = nearest(event);
            const stop = next?.type === 'item' ? (stops?.indexOf(next.id) ?? -1) : -1;
            if (stop >= 0) setStep(stop);
            else pick(next);
          }}
          onPointerMove={(event) => {
            if (event.pointerType !== 'mouse') return;
            const next = nearest(event);
            if (next?.id !== hovered?.id || next?.type !== hovered?.type) setHovered(next);
          }}
          onPointerLeave={() => setHovered(null)}
        >
          <g
            ref={drawing}
            className={s.drawing}
            style={{ transform: `scale(${view.zoom}) translate(${-view.x}px, ${-view.y}px)`, '--k': k } as React.CSSProperties}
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
            {stops?.slice(1).map((id, i) => {
              const d = curve(map.items[stops[i]], map.items[id], map);
              return (
                <g key={`${picked!.id} ${id}`}>
                  <path className={s.way} d={d} />
                  <path className={s.walked} d={d} pathLength={1} data-on={i < step ? '' : undefined} />
                </g>
              );
            })}
            {sections.map((section) =>
              section.items.map(({ id }) => (
                <circle
                  key={id}
                  className={s.dot}
                  data-on={lit?.items.has(id) ? '' : undefined}
                  data-picked={current === id ? '' : undefined}
                  data-ahead={stops && stops.indexOf(id) > step ? '' : undefined}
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
                    <tspan key={line} x={x} y={y + (4.5 + (i - (section.label.length - 1) / 2) * 15) * k}>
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
                data-picked={current === title.id ? '' : undefined}
                data-ahead={stops && stops.indexOf(title.id) > step ? '' : undefined}
                x={title.x}
                y={title.y}
                fontSize={LINE * k}
              >
                {title.text}
              </text>
            ))}
          </g>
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
          ) : picked?.type === 'route' ? (
            props.routeDetails!(picked.id, step, setStep, pick)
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
