import type { CollectionEntry } from 'astro:content';
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from 'd3-force';

export type ContentKind = 'blog' | 'notes' | 'projects';
export type GraphNodeKind = ContentKind | 'tag';
// story: a series chapter and its parent. link: one piece links to another. tag: shared topic.
export type GraphEdgeKind = 'story' | 'link' | 'tag';

/** One piece of content, before it becomes a node. Ids look like "notes/building-fluffy". */
export type GraphSource = {
  kind: ContentKind;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  story?: string[];
  links?: string[];
};

export type GraphNode = {
  id: string;
  kind: GraphNodeKind;
  title: string;
  label: string;
  description: string;
  href?: string;
  x: number;
  y: number;
};

export type GraphEdge = { source: string; target: string; kind: GraphEdgeKind };

export type SiteGraphData = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  viewBox: { x: number; y: number; width: number; height: number };
};

export type SimNode = SimulationNodeDatum & { id: string; kind: GraphNodeKind; label: string };
export type SimEdge = SimulationLinkDatum<SimNode> & { kind: GraphEdgeKind };

// A tag on a single piece connects nothing, so only shared tags become nodes.
const MIN_TAG_USES = 2;
// Site links in Markdown or JSX: ](/notes/building-fluffy/) or href="/blog/x/".
const INTERNAL_LINK = /(?:\]\(\s*|href=["'])\/(blog|notes|projects)\/([a-z0-9-]+)\/?/g;
const PADDING = 32;
const MIN_WIDTH = 640;
const MIN_HEIGHT = 420;

export function nodeRadius(kind: GraphNodeKind): number {
  return { blog: 7, notes: 6, projects: 8, tag: 4 }[kind];
}

// An estimate of the rendered label width: text is 12px serif, topics 11px monospace.
function labelWidth(node: { kind: GraphNodeKind; label: string }): number {
  return node.label.length * (node.kind === 'tag' ? 6.7 : 6);
}

// The box a dot and its label take up. Labels sit to the right of the dot.
function labelBox(node: SimNode) {
  const radius = nodeRadius(node.kind);
  const x = node.x ?? 0;
  const y = node.y ?? 0;
  return { left: x - radius, right: x + radius + 6 + labelWidth(node), top: y - 10, bottom: y + 10 };
}

// forceCollide only knows circles. This pushes apart overlapping label boxes,
// along whichever axis needs the smaller move (usually up or down).
function forceLabelCollide(padding = 4, strength = 0.5) {
  let nodes: SimNode[] = [];
  const force = () => {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const boxA = labelBox(a);
        const boxB = labelBox(b);
        const overlapX = Math.min(boxA.right, boxB.right) - Math.max(boxA.left, boxB.left) + padding;
        const overlapY = Math.min(boxA.bottom, boxB.bottom) - Math.max(boxA.top, boxB.top) + padding;
        if (overlapX <= 0 || overlapY <= 0) continue;

        if (overlapX < overlapY) {
          const push = (overlapX / 2) * strength * ((a.x ?? 0) < (b.x ?? 0) ? -1 : 1);
          a.vx = (a.vx ?? 0) + push;
          b.vx = (b.vx ?? 0) - push;
        } else {
          const push = (overlapY / 2) * strength * ((a.y ?? 0) < (b.y ?? 0) ? -1 : 1);
          a.vy = (a.vy ?? 0) + push;
          b.vy = (b.vy ?? 0) - push;
        }
      }
    }
  };
  force.initialize = (initial: SimNode[]) => {
    nodes = initial;
  };
  return force;
}

/** The same forces lay out the graph at build time and react to dragging in the browser. */
export function createSimulation(nodes: SimNode[], edges: SimEdge[]) {
  return forceSimulation<SimNode, SimEdge>(nodes)
    .force(
      'link',
      forceLink<SimNode, SimEdge>(edges)
        .id((node) => node.id)
        .distance((edge) => (edge.kind === 'tag' ? 70 : 95))
        .strength((edge) => (edge.kind === 'tag' ? 0.2 : 0.6)),
    )
    .force('charge', forceManyBody<SimNode>().strength(-260))
    .force('collide', forceCollide<SimNode>((node) => nodeRadius(node.kind) + 10))
    .force('labels', forceLabelCollide())
    .force('x', forceX<SimNode>(0).strength(0.05))
    .force('y', forceY<SimNode>(0).strength(0.08));
}

export function fromEntry(
  entry: CollectionEntry<'blog'> | CollectionEntry<'notes'> | CollectionEntry<'projects'>,
): GraphSource {
  const story = entry.collection === 'blog' ? entry.data.story : undefined;
  return {
    kind: entry.collection,
    slug: entry.id,
    title: entry.data.title,
    description: entry.data.description,
    tags: entry.data.tags,
    story: story
      ? [story.parent, ...story.dependsOn, ...story.related].flatMap((slug) => (slug ? `blog/${slug}` : []))
      : [],
    links: [...(entry.body ?? '').matchAll(INTERNAL_LINK)].map((match) => `${match[1]}/${match[2]}`),
  };
}

/** Pass linkable: false for demo data, whose nodes have no pages to open. */
export function buildSiteGraph(sources: GraphSource[], { linkable = true } = {}): SiteGraphData {
  const content = new Map<string, Omit<GraphNode, 'x' | 'y'>>();
  for (const source of sources) {
    const id = `${source.kind}/${source.slug}`;
    content.set(id, {
      id,
      kind: source.kind,
      title: source.title,
      label: shortLabel(source.title),
      description: source.description,
      href: linkable ? `/${id}/` : undefined,
    });
  }

  const edges = new Map<string, GraphEdge>();
  const addEdge = (source: string, target: string, kind: GraphEdgeKind) => {
    const key = [source, target].sort().join('|');
    if (source !== target && !edges.has(key)) edges.set(key, { source, target, kind });
  };

  // Story edges go first so a story pair that also links keeps the story style.
  for (const source of sources) {
    for (const other of source.story ?? []) {
      if (content.has(other)) addEdge(other, `${source.kind}/${source.slug}`, 'story');
    }
  }
  for (const source of sources) {
    for (const other of source.links ?? []) {
      if (content.has(other)) addEdge(`${source.kind}/${source.slug}`, other, 'link');
    }
  }

  const tagUses = new Map<string, string[]>();
  for (const source of sources) {
    for (const tag of source.tags) {
      tagUses.set(tag, [...(tagUses.get(tag) ?? []), `${source.kind}/${source.slug}`]);
    }
  }

  const tags: Omit<GraphNode, 'x' | 'y'>[] = [];
  for (const [tag, ids] of tagUses) {
    if (ids.length < MIN_TAG_USES) continue;
    const id = `tag/${tag}`;
    tags.push({
      id,
      kind: 'tag',
      title: tag,
      label: tag,
      description: `A topic shared by ${ids.length} pieces.`,
      href: linkable ? `/tags/${tag}/` : undefined,
    });
    for (const contentId of ids) addEdge(contentId, id, 'tag');
  }

  // Tags first, so content dots and labels draw on top of them.
  const unplaced = [...tags, ...content.values()];
  const simNodes: SimNode[] = unplaced.map(({ id, kind, label }) => ({ id, kind, label }));
  const simEdges: SimEdge[] = [...edges.values()].map((edge) => ({ ...edge }));
  createSimulation(simNodes, simEdges).stop().tick(300);

  const nodes = unplaced.map((node, index) => ({
    ...node,
    x: Math.round(simNodes[index].x ?? 0),
    y: Math.round(simNodes[index].y ?? 0),
  }));

  return { nodes, edges: [...edges.values()], viewBox: fitViewBox(nodes) };
}

function shortLabel(title: string): string {
  const head = title.split(':')[0].trim();
  return head.length > 30 ? `${head.slice(0, 29).trimEnd()}…` : head;
}

// Labels sit to the right of each dot, so the box makes room for them.
function fitViewBox(nodes: GraphNode[]): SiteGraphData['viewBox'] {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const node of nodes) {
    const radius = nodeRadius(node.kind);
    minX = Math.min(minX, node.x - radius);
    maxX = Math.max(maxX, node.x + radius + 6 + labelWidth(node));
    minY = Math.min(minY, node.y - radius - 8);
    maxY = Math.max(maxY, node.y + radius + 8);
  }

  const width = Math.max(MIN_WIDTH, maxX - minX + PADDING * 2);
  const height = Math.max(MIN_HEIGHT, maxY - minY + PADDING * 2);
  return {
    x: Math.floor((minX + maxX - width) / 2),
    y: Math.floor((minY + maxY - height) / 2),
    width: Math.ceil(width),
    height: Math.ceil(height),
  };
}
