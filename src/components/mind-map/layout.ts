// Works out where everything sits on a mind map. Runs while the page is built,
// so the browser gets fixed positions and the map never shifts around.
import { forceCollide, forceLink, forceSimulation, forceX, forceY, type SimulationNodeDatum } from 'd3-force';

export type MapItem = {
  id: string;
  title: string;
  /** The dot's size on the wide map. */
  radius: number;
};
export type MapSection = {
  key: string;
  name: string;
  /** The short name on the map, one string per line. */
  label: string[];
  color: string;
  items: MapItem[];
};
export type MapLink = { from: string; to: string };

export type MapLayout = {
  width: number;
  height: number;
  sections: Record<string, { x: number; y: number }>;
  items: Record<string, { x: number; y: number; r: number }>;
};

type Size = {
  width: number;
  height: number;
  /** Gap between the map's edge and the middle of the sections. */
  margin: number;
  /** Width of one letter in the section names, so dots stay clear of them. */
  letter: number;
  /** Scales the dots. */
  dot: number;
  /** Spaces the dots unevenly, from 0 to 1. Small groups look like crosses and stars without it. */
  uneven?: number;
};

type Node = SimulationNodeDatum & { id: string; section: string; r: number; isSection: boolean };

/** Spreads the sections around an ellipse, giving bigger sections more of the edge. */
function sectionCentres(sections: MapSection[], { width, height, margin }: Size) {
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

  const share = sections.map((s) => 5 + Math.sqrt(s.items.length));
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

export function layoutMap(sections: MapSection[], links: MapLink[], size: Size): MapLayout {
  const centres = sectionCentres(sections, size);
  const nodes: Node[] = [];

  const uneven = size.uneven ?? 0;
  sections.forEach((section, turn) => {
    const { x, y } = centres.get(section.key)!;
    const longestLine = Math.max(...section.label.map((line) => line.length));
    const clear = Math.max(5, longestLine / 2) * size.letter;
    nodes.push({ id: `section:${section.key}`, section: section.key, r: clear, isSection: true, fx: x, fy: y });
    section.items.forEach((item, i) => {
      const nudge = uneven * (0.5 * Math.sin(i * 4.7 + turn * 2.1) + turn);
      const angle = ((i + nudge) / section.items.length) * Math.PI * 2;
      nodes.push({
        id: item.id,
        section: section.key,
        r: item.radius * size.dot,
        isSection: false,
        x: x + Math.cos(angle) * clear * 1.3,
        y: y + Math.sin(angle) * clear * 1.3,
      });
    });
  });

  // Dots crowd around their section's name, and lean a little towards the dots they link to.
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
    items: Object.fromEntries(
      nodes.filter((n) => !n.isSection).map((n) => [n.id, { x: round(n.x!), y: round(n.y!), r: round(n.r) }]),
    ),
  };
}
