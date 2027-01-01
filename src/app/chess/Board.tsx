'use client';
// A chessboard that slides its pieces, points at things, and can be played on by dragging, tapping or keyboard.
import { useMemo, useRef, useState } from 'react';
import { findUci } from '@/lib/chess/review/pgn';
import { parseFen } from '@/lib/chess/rules/fen';
import { legalMoves } from '@/lib/chess/rules/moves';
import { EMPTY, QUEEN } from '@/lib/chess/rules/pieces';
import { squareName } from '@/lib/chess/rules/squares';
import s from './Board.module.css';

export type Tone = 'good' | 'bad' | 'hint';

export interface Arrow {
  from: string;
  to: string;
  tone: Tone;
}

export interface BoardProps {
  /** What the board shows, for people who can't see it. */
  label: string;
  fen: string;
  orientation?: 'white' | 'black';
  lastMove?: { from: string; to: string };
  arrows?: Arrow[];
  rings?: string[];
  /** A verdict pinned to the corner of a square, such as "??". */
  badge?: { square: string; text: string; color: string };
  /** When given, the side to move can be played. */
  onMove?: (uci: string) => void;
}

const TONES: Record<Tone, string> = { good: '#2f7d43', bad: '#c8371b', hint: '#1a1a1a' };

const PIECES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };

export default function Board({
  label,
  fen,
  orientation = 'white',
  lastMove,
  arrows = [],
  rings = [],
  badge,
  onMove,
}: BoardProps) {
  // Pieces keep their identity from one position to the next, which is what lets them slide.
  const [placed, setPlaced] = useState(() => ({ fen, pieces: place(fen, []) }));
  let { pieces } = placed;
  if (placed.fen !== fen) {
    pieces = place(fen, pieces);
    setPlaced({ fen, pieces });
  }

  const [picked, setPicked] = useState<{ square: string; fen: string } | null>(null);
  // A square picked in an earlier position no longer means anything.
  const selected = onMove && picked?.fen === fen ? picked.square : undefined;
  const [held, setHeld] = useState<{ square: string; x: number; y: number } | null>(null);
  const press = useRef<{ square: string; x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const board = useRef<HTMLDivElement>(null);

  const isWhite = orientation === 'white';
  /** A square's column and row on screen. */
  const at = (square: string) => {
    const file = square.charCodeAt(0) - 97;
    const rank = Number(square[1]) - 1;
    return isWhite ? { x: file, y: 7 - rank } : { x: 7 - file, y: rank };
  };
  const squareAt = (x: number, y: number) =>
    x < 0 || x > 7 || y < 0 || y > 7 ? '' : 'abcdefgh'[isWhite ? x : 7 - x] + (isWhite ? 8 - y : y + 1);

  /** Where each piece that can move may go. Pawns always become queens. */
  const moves = useMemo(() => {
    const found = new Map<string, string[]>();
    if (!onMove) return found;
    for (const { from, to, promotion } of legalMoves(parseFen(fen))) {
      if (promotion !== EMPTY && promotion !== QUEEN) continue;
      const start = squareName(from);
      found.set(start, [...(found.get(start) ?? []), squareName(to)]);
    }
    return found;
  }, [fen, onMove]);

  const tryMove = (from: string, to: string) => {
    if (!moves.get(from)?.includes(to)) return false;
    setPicked(null);
    onMove?.(findUci(parseFen(fen), from + to) ? from + to : `${from}${to}q`);
    return true;
  };
  const pick = (square: string) => {
    if (selected && tryMove(selected, square)) return;
    setPicked(moves.has(square) && square !== selected ? { square, fen } : null);
  };

  const drop = (event: React.PointerEvent) => {
    const start = press.current;
    press.current = null;
    if (!held || !start || !board.current) return;
    const { left, top, width } = board.current.getBoundingClientRect();
    const size = width / 8;
    setHeld(null);
    tryMove(start.square, squareAt(Math.floor((event.clientX - left) / size), Math.floor((event.clientY - top) / size)));
  };
  const drag = (event: React.PointerEvent) => {
    const start = press.current;
    if (!start || !board.current) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (!held && Math.hypot(x, y) < 6) return;
    if (!held) {
      dragged.current = true;
      setPicked({ square: start.square, fen });
    }
    const size = board.current.clientWidth / 8;
    setHeld({ square: start.square, x: x / size, y: y / size });
  };

  const pieceOn = new Map(pieces.map(({ square, piece }) => [square, piece]));
  const centre = (square: string) => ({ x: at(square).x + 0.5, y: at(square).y + 0.5 });
  const targets = selected ? (moves.get(selected) ?? []) : [];

  return (
    <div ref={board} className={s.board} role={onMove ? 'group' : 'img'} aria-label={label}>
      <div className={s.squares} aria-hidden="true">
        <svg className={s.overlay} viewBox="0 0 8 8" style={{ zIndex: 0 }}>
          {lastMove && [lastMove.from, lastMove.to].map((square) => <Tint key={square} {...at(square)} opacity={0.55} />)}
          {selected && <Tint {...at(selected)} opacity={0.8} />}
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} fontSize={0.18} fontWeight={700}>
              <text x={i + 0.93} y={7.94} textAnchor="end" fill={i % 2 ? '#5d5646' : '#ece5d6'}>
                {'abcdefgh'[isWhite ? i : 7 - i]}
              </text>
              <text x={0.06} y={i + 0.2} fill={i % 2 ? '#ece5d6' : '#5d5646'}>
                {isWhite ? 8 - i : i + 1}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {pieces.map(({ id, piece, square }) => {
        const { x, y } = at(square);
        const isHeld = held?.square === square;
        return (
          <svg
            key={id}
            aria-hidden="true"
            viewBox="0 0 45 45"
            className={`${s.piece} ${isHeld ? s.held : square === lastMove?.to ? s.moved : ''}`}
            style={{ translate: `${(x + (isHeld ? held.x : 0)) * 100}% ${(y + (isHeld ? held.y : 0)) * 100}%` }}
          >
            <use href={`/chess/pieces.svg#${piece}`} />
          </svg>
        );
      })}

      <svg className={s.overlay} viewBox="0 0 8 8" aria-hidden="true">
        {targets.map((square) => {
          const { x, y } = centre(square);
          return pieceOn.has(square) ? (
            <circle key={square} cx={x} cy={y} r={0.44} fill="none" stroke="#1a1a1a" strokeOpacity={0.5} strokeWidth={0.07} />
          ) : (
            <circle key={square} cx={x} cy={y} r={0.15} fill="#1a1a1a" fillOpacity={0.5} />
          );
        })}
        {rings.map((square) => {
          const { x, y } = centre(square);
          return (
            <circle key={fen + square} className={s.ring} cx={x} cy={y} r={0.44} fill="none" stroke={TONES.bad} strokeWidth={0.08} />
          );
        })}
        {longestFirst(arrows).map(({ from, to, tone }) => (
          <ArrowShape key={fen + from + to} start={centre(from)} end={centre(to)} color={TONES[tone]} />
        ))}
        {badge && <Badge key={fen + badge.square + badge.text} {...centre(badge.square)} text={badge.text} color={badge.color} />}
      </svg>

      {onMove && (
        <div className={s.hits}>
          {Array.from({ length: 64 }, (_, i) => {
            const square = squareAt(i % 8, Math.floor(i / 8));
            const piece = pieceOn.get(square);
            const movable = moves.has(square);
            return (
              <button
                key={square}
                type="button"
                disabled={!movable && !targets.includes(square)}
                data-movable={movable || undefined}
                aria-pressed={movable ? square === selected : undefined}
                aria-label={
                  piece
                    ? `${piece[0] === 'w' ? 'White' : 'Black'} ${PIECES[piece[1].toLowerCase() as keyof typeof PIECES]} on ${square}`
                    : `Move to ${square}`
                }
                onPointerDown={(event) => {
                  dragged.current = false;
                  if (!movable || event.button !== 0) return;
                  press.current = { square, x: event.clientX, y: event.clientY };
                  event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={drag}
                onPointerUp={drop}
                onPointerCancel={() => {
                  press.current = null;
                  setHeld(null);
                }}
                // A drag ends in a click too, which would pick the piece up again.
                onClick={() => (dragged.current ? (dragged.current = false) : pick(square))}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

interface Placed {
  id: number;
  /** Colour and kind, such as "wN". */
  piece: string;
  square: string;
}

/** Reads the pieces off a position, giving each the id it had before if it only moved. */
function place(fen: string, before: Placed[]): Placed[] {
  const now = fen
    .split(' ')[0]
    .split('/')
    .flatMap((row, y) => {
      let x = 0;
      return [...row].flatMap((char) => {
        if (/\d/.test(char)) {
          x += Number(char);
          return [];
        }
        const piece = (char === char.toUpperCase() ? 'w' : 'b') + char.toUpperCase();
        return [{ piece, square: 'abcdefgh'[x++] + (8 - y) }];
      });
    });
  const left = [...before];
  const take = (matches: (old: Placed) => boolean) => {
    const index = left.findIndex(matches);
    return index < 0 ? undefined : left.splice(index, 1)[0].id;
  };
  let nextId = Math.max(-1, ...before.map(({ id }) => id)) + 1;
  const stayed = now.map((p) => take((old) => old.square === p.square && old.piece === p.piece));
  return (
    now
      .map((p, i) => ({ ...p, id: stayed[i] ?? take((old) => old.piece === p.piece) ?? nextId++ }))
      // Reordering the page's elements would cut their slides short.
      .sort((a, b) => a.id - b.id)
  );
}

const Tint = ({ x, y, opacity }: { x: number; y: number; opacity: number }) => (
  <rect x={x} y={y} width={1} height={1} fill="#f8dc48" fillOpacity={opacity} />
);

const Badge = ({ x, y, text, color }: { x: number; y: number; text: string; color: string }) => (
  <g className={s.badge} fontWeight={700}>
    <circle cx={x + 0.38} cy={y - 0.38} r={0.24} fill={color} stroke="#fff" strokeWidth={0.04} />
    <text x={x + 0.38} y={y - 0.37} fontSize={0.26} textAnchor="middle" dominantBaseline="central" fill="#fff">
      {text}
    </text>
  </g>
);

/** Short arrows go on top, or a long one along the same line hides them. */
const longestFirst = (arrows: Arrow[]) => {
  const length = ({ from, to }: Arrow) =>
    Math.hypot(from.charCodeAt(0) - to.charCodeAt(0), from.charCodeAt(1) - to.charCodeAt(1));
  return [...arrows].sort((a, b) => length(b) - length(a));
};

const HEAD = 0.34;

type Point = { x: number; y: number };

function ArrowShape({ start, end, color }: { start: Point; end: Point; color: string }) {
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  const [ux, uy] = [(end.x - start.x) / length, (end.y - start.y) / length];
  // Stop a little short of the centre, so the piece there stays readable.
  const tip = { x: end.x - ux * 0.1, y: end.y - uy * 0.1 };
  const neck = { x: tip.x - ux * HEAD, y: tip.y - uy * HEAD };
  const side = HEAD * 0.6;
  return (
    <g opacity={0.9}>
      <line
        className={s.shaft}
        pathLength={1}
        x1={start.x + ux * 0.25}
        y1={start.y + uy * 0.25}
        x2={neck.x}
        y2={neck.y}
        stroke={color}
        strokeWidth={0.16}
      />
      <polygon
        className={s.head}
        fill={color}
        points={`${tip.x},${tip.y} ${neck.x - uy * side},${neck.y + ux * side} ${neck.x + uy * side},${neck.y - ux * side}`}
      />
    </g>
  );
}
