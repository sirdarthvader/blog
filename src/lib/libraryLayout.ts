// Works out where everything sits on the library map. Runs while the page is built,
// so the browser gets fixed positions and the map never shifts around.
import { forceCollide, forceLink, forceSimulation, forceX, forceY, type SimulationNodeDatum } from 'd3-force';
import { books, links, sections } from './library';

export type MapLayout = {
  width: number;
  height: number;
  sections: Record<string, { x: number; y: number }>;
  books: Record<string, { x: number; y: number; r: number }>;
};

type Size = {
  width: number;
  height: number;
  /** Gap between the map's edge and the middle of the sections. */
  margin: number;
  /** Width of one letter in the section names, so dots stay clear of them. */
  letter: number;
  /** Scales the book dots. */
  dot: number;
};

type Node = SimulationNodeDatum & { id: string; section: string; r: number; isSection: boolean };

const RADIUS = { short: 5, dip: 5.5, medium: 6.5, long: 8.5, reference: 9 };

/** Spreads the sections around an ellipse, giving bigger sections more of the edge. */
function sectionCentres({ width, height, margin }: Size) {
  const steps = 2000;
  const rx = width / 2 - margin;
  const ry = height / 2 - margin;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (i / steps) * Math.PI * 2 - Math.PI / 2;
    return { x: width / 2 + Math.cos(angle) * rx, y: height / 2 + Math.sin(angle) * ry };
  });
  const travelled = [0];
  for (let i = 1; i <= steps; i++) {
    travelled.push(travelled[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  }

  const share = sections.map((s) => 5 + Math.sqrt(s.books.length));
  const total = share.reduce((sum, n) => sum + n, 0);
  let used = 0;
  return new Map(
    sections.map((section, i) => {
      const target = ((used + share[i] / 2) / total) * travelled[steps];
      used += share[i];
      return [section.key, points[travelled.findIndex((d) => d >= target)]];
    }),
  );
}

export function layoutMap(size: Size): MapLayout {
  const centres = sectionCentres(size);
  const nodes: Node[] = [];

  for (const section of sections) {
    const { x, y } = centres.get(section.key)!;
    const longestLine = Math.max(...section.label.map((line) => line.length));
    const clear = Math.max(5, longestLine / 2) * size.letter;
    nodes.push({ id: `section:${section.key}`, section: section.key, r: clear, isSection: true, fx: x, fy: y });
    section.books.forEach((book, i) => {
      const angle = (i / section.books.length) * Math.PI * 2;
      nodes.push({
        id: book.id,
        section: section.key,
        r: RADIUS[book.length] * size.dot,
        isSection: false,
        x: x + Math.cos(angle) * clear * 1.3,
        y: y + Math.sin(angle) * clear * 1.3,
      });
    });
  }

  // Books crowd around their section's name, and lean a little towards the books they link to.
  const simulation = forceSimulation(nodes)
    .force('collide', forceCollide<Node>((n) => (n.isSection ? n.r : n.r + 2.5 * size.dot)).iterations(3))
    .force('x', forceX<Node>((n) => centres.get(n.section)!.x).strength(0.16))
    .force('y', forceY<Node>((n) => centres.get(n.section)!.y).strength(0.16))
    .force(
      'links',
      forceLink<Node, { source: string; target: string }>(links.map((l) => ({ source: l.from, target: l.to })))
        .id((n) => n.id)
        .strength(0.004),
    )
    .stop();
  simulation.tick(300);

  const round = (n: number) => Math.round(n * 10) / 10;
  return {
    width: size.width,
    height: size.height,
    sections: Object.fromEntries([...centres].map(([key, p]) => [key, { x: round(p.x), y: round(p.y) }])),
    books: Object.fromEntries(
      nodes.filter((n) => !n.isSection).map((n) => [n.id, { x: round(n.x!), y: round(n.y!), r: round(n.r) }]),
    ),
  };
}
