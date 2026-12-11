import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent, PointerEvent } from 'react';
import type { Simulation } from 'd3-force';
import {
  createSimulation,
  nodeRadius,
  type GraphNodeKind,
  type SimEdge,
  type SimNode,
  type SiteGraphData,
} from '../lib/siteGraph';
import './SiteGraph.css';

type Point = { x: number; y: number };
type Drag = { id: string; pointerId: number; startX: number; startY: number; moved: boolean };

const KIND_LABEL: Record<GraphNodeKind, string> = {
  blog: 'Writing',
  notes: 'Note',
  projects: 'Project',
  tag: 'Topic',
};
// Nodes ripple out from the centre over this long when the page opens.
const ENTRANCE_MS = 900;
// A press that moves less than this is a click, not a drag.
const DRAG_THRESHOLD = 4;

export default function SiteGraph({ graphs }: { graphs: { label: string; graph: SiteGraphData }[] }) {
  const [index, setIndex] = useState(0);

  return (
    <div className="site-graph">
      {graphs.length > 1 && (
        <div className="site-graph-switch" role="group" aria-label="Data shown in the graph">
          {graphs.map((option, optionIndex) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={optionIndex === index}
              onClick={() => setIndex(optionIndex)}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
      {/* A new key remounts the view, so switching data replays the entrance. */}
      <GraphView key={index} graph={graphs[index].graph} />
    </div>
  );
}

function GraphView({ graph }: { graph: SiteGraphData }) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<Simulation<SimNode, SimEdge> | null>(null);
  const simNodesRef = useRef(new Map<string, SimNode>());
  const dragRef = useRef<Drag | null>(null);
  const suppressClickRef = useRef(false);
  const pointerTypeRef = useRef('mouse');

  const [positions, setPositions] = useState(
    () => new Map<string, Point>(graph.nodes.map((node) => [node.id, { x: node.x, y: node.y }])),
  );
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const active = hovered ?? focused ?? selected;

  const nodesById = useMemo(() => new Map(graph.nodes.map((node) => [node.id, node])), [graph]);

  const neighbours = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const { source, target } of graph.edges) {
      map.set(source, (map.get(source) ?? new Set()).add(target));
      map.set(target, (map.get(target) ?? new Set()).add(source));
    }
    return map;
  }, [graph]);

  // Delay grows with distance from the centre, so the graph appears to grow outwards.
  const delays = useMemo(() => {
    const farthest = Math.max(1, ...graph.nodes.map((node) => Math.hypot(node.x, node.y)));
    return new Map(
      graph.nodes.map((node) => [node.id, Math.round((Math.hypot(node.x, node.y) / farthest) * ENTRANCE_MS)]),
    );
  }, [graph]);

  useEffect(() => {
    const nodes: SimNode[] = graph.nodes.map(({ id, kind, label, x, y }) => ({ id, kind, label, x, y }));
    const edges: SimEdge[] = graph.edges.map((edge) => ({ ...edge }));
    simNodesRef.current = new Map(nodes.map((node) => [node.id, node]));

    // The layout was settled at build time, so the simulation waits until a drag.
    const simulation = createSimulation(nodes, edges)
      .alpha(0)
      .stop()
      .on('tick', () => {
        setPositions(new Map(nodes.map((node) => [node.id, { x: node.x ?? 0, y: node.y ?? 0 }])));
      });
    simulationRef.current = simulation;

    // On small screens the graph is wider than the page: start the scroll at its centre.
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.scrollLeft = (canvas.scrollWidth - canvas.clientWidth) / 2;
      canvas.scrollTop = (canvas.scrollHeight - canvas.clientHeight) / 2;
    }

    return () => {
      simulation.stop();
    };
  }, [graph]);

  function toSvgPoint(clientX: number, clientY: number): Point | null {
    const matrix = svgRef.current?.getScreenCTM();
    if (!matrix) return null;
    const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
    return { x: point.x, y: point.y };
  }

  function onPointerDown(event: PointerEvent<HTMLAnchorElement>, id: string) {
    pointerTypeRef.current = event.pointerType;
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { id, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false };
  }

  function onPointerMove(event: PointerEvent<HTMLAnchorElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
    if (!drag.moved && distance < DRAG_THRESHOLD) return;

    const node = simNodesRef.current.get(drag.id);
    const simulation = simulationRef.current;
    const point = toSvgPoint(event.clientX, event.clientY);
    if (!node || !simulation || !point) return;

    if (!drag.moved) {
      drag.moved = true;
      simulation.alpha(Math.max(simulation.alpha(), 0.3)).alphaTarget(0.15).restart();
    }
    const { x, y, width, height } = graph.viewBox;
    node.fx = clamp(point.x, x + 12, x + width - 12);
    node.fy = clamp(point.y, y + 12, y + height - 12);
  }

  function onPointerUp(event: PointerEvent<HTMLAnchorElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (!drag.moved) return;

    suppressClickRef.current = true;
    const node = simNodesRef.current.get(drag.id);
    if (node) {
      node.fx = null;
      node.fy = null;
    }
    simulationRef.current?.alphaTarget(0);
  }

  function onClick(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      event.preventDefault();
      return;
    }
    // A keyboard press (detail 0) opens the link. On touch, the first tap shows the details.
    if (event.detail !== 0 && pointerTypeRef.current !== 'mouse' && selected !== id) {
      event.preventDefault();
      setSelected(id);
    }
  }

  const activeNode = active ? nodesById.get(active) : undefined;
  const activeNeighbours = active ? neighbours.get(active) : undefined;
  const { x, y, width, height } = graph.viewBox;

  return (
    <div className="site-graph-layout">
      <div className="site-graph-canvas" ref={canvasRef}>
        <svg
          ref={svgRef}
          className={`site-graph-svg${active ? ' has-active' : ''}`}
          viewBox={`${x} ${y} ${width} ${height}`}
          width={width}
          height={height}
          // Shrinks to fit wide screens, but stops at 70% so labels stay readable on phones.
          style={{ width: '100%', maxWidth: width, minWidth: Math.round(width * 0.7), height: 'auto' }}
          role="group"
          aria-label="Graph of how the writing, notes and projects connect"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <g>
            {graph.edges.map((edge) => {
              const from = positions.get(edge.source);
              const to = positions.get(edge.target);
              if (!from || !to) return null;
              const lit = edge.source === active || edge.target === active;
              const delay = Math.max(delays.get(edge.source) ?? 0, delays.get(edge.target) ?? 0) + 120;
              return (
                <path
                  key={`${edge.source}|${edge.target}`}
                  className={`site-graph-edge site-graph-edge-${edge.kind}${lit ? ' is-lit' : ''}`}
                  d={`M${from.x} ${from.y}L${to.x} ${to.y}`}
                  pathLength={1}
                  style={{ '--delay': `${delay}ms` } as CSSProperties}
                />
              );
            })}
          </g>
          <g>
            {graph.nodes.map((node) => {
              const point = positions.get(node.id);
              if (!point) return null;
              const lit = !active || node.id === active || Boolean(activeNeighbours?.has(node.id));
              const radius = nodeRadius(node.kind);
              const classes = [
                'site-graph-node',
                `kind-${node.kind}`,
                lit && 'is-lit',
                node.id === active && 'is-active',
              ].filter(Boolean);
              // JSX types <a> as HTML, so the SVG transform sits on a wrapping <g>.
              return (
                <g
                  key={node.id}
                  className={classes.join(' ')}
                  transform={`translate(${point.x} ${point.y})`}
                  style={{ '--delay': `${delays.get(node.id) ?? 0}ms` } as CSSProperties}
                >
                  <a
                    href={node.href}
                    tabIndex={0}
                    aria-label={`${node.title} (${KIND_LABEL[node.kind]})`}
                    onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(node.id)}
                    onPointerLeave={() => setHovered(null)}
                    onFocus={() => setFocused(node.id)}
                    onBlur={() => setFocused(null)}
                    onPointerDown={(event) => onPointerDown(event, node.id)}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                    onClick={(event) => onClick(event, node.id)}
                  >
                    <circle r={radius} />
                    <text x={radius + 6} dy="0.35em">
                      {node.label}
                    </text>
                  </a>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <aside className="site-graph-side">
        <div className="site-graph-detail" aria-live="polite">
          {activeNode ? (
            <>
              <p className="site-graph-meta">
                <span className={`site-graph-dot kind-${activeNode.kind}`} />
                {KIND_LABEL[activeNode.kind]} · {activeNeighbours?.size ?? 0}{' '}
                {activeNeighbours?.size === 1 ? 'connection' : 'connections'}
              </p>
              {activeNode.href ? (
                <a className="site-graph-title" href={activeNode.href}>
                  {activeNode.title}
                </a>
              ) : (
                <p className="site-graph-title">{activeNode.title}</p>
              )}
              <p className="site-graph-description">{activeNode.description}</p>
            </>
          ) : (
            <p className="site-graph-hint">
              Hover or tap a dot to trace its connections. Drag one to pull the graph around.
            </p>
          )}
        </div>

        <ul className="site-graph-legend">
          {(['blog', 'notes', 'projects', 'tag'] as const).map((kind) => (
            <li key={kind}>
              <span className={`site-graph-dot kind-${kind}`} />
              {KIND_LABEL[kind]}
            </li>
          ))}
          <li>
            <span className="site-graph-line site-graph-edge-story" />
            Series
          </li>
          <li>
            <span className="site-graph-line site-graph-edge-link" />
            Links to
          </li>
        </ul>
      </aside>
    </div>
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
