import { START_FEN, parseFen } from '../rules/fen';
import { Game, GameStatus, playMove, startGame } from '../rules/game';
import { legalMoves } from '../rules/moves';
import { EMPTY, PAWN, charToPiece, pieceToChar, typeOf } from '../rules/pieces';
import type { Move, Position } from '../rules/position';
import { fileOf, parseSquare, rankOf, squareName } from '../rules/squares';

/** One move by one side. */
export interface Ply {
  san: string;
  uci: string;
  fenBefore: string;
  fenAfter: string;
  /** The state of the game after the move. */
  status: GameStatus;
  /** Seconds left on the mover's clock, and seconds this move took. */
  clock?: number;
  spent?: number;
}

export interface ParsedGame {
  headers: Record<string, string>;
  startFen: string;
  plies: Ply[];
}

const RESULTS = new Set(['1-0', '0-1', '1/2-1/2', '*']);

/** Reads the main line of a PGN. Throws when a move is not legal. */
export function parsePgn(pgn: string): ParsedGame {
  const headers: Record<string, string> = {};
  const body = pgn.replace(
    /^\s*\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]\s*$/gm,
    (_line, name: string, value: string) => {
      headers[name] = value;
      return '';
    },
  );

  let game: Game = startGame(headers.FEN ?? START_FEN);
  const startFen = game.fen;
  const plies: Ply[] = [];
  let variationDepth = 0;

  const tokens = body.match(/\{[^}]*\}|;[^\n]*|[()]|[^\s{}();]+/g) ?? [];
  for (const token of tokens) {
    if (token === '(') variationDepth++;
    else if (token === ')') variationDepth--;
    else if (variationDepth > 0 || token[0] === ';') continue;
    else if (token[0] === '{') {
      const clock = token.match(/%clk\s+(\d+):(\d+):([\d.]+)/);
      const last = plies[plies.length - 1];
      if (clock && last) {
        const [, hours, minutes, seconds] = clock.map(Number);
        last.clock = hours * 3600 + minutes * 60 + seconds;
      }
    } else if (RESULTS.has(token)) break;
    else {
      const san = token.replace(/^\d+\.*/, '').replace(/^\.+/, '');
      if (!san || san[0] === '$') continue;
      const position = parseFen(game.fen);
      const move = findSan(position, san);
      if (!move) {
        const number = Math.floor(plies.length / 2) + 1;
        throw new Error(`Move ${number}, "${san}", is not legal here.`);
      }
      const next = playMove(game, move);
      plies.push({
        san: next.history[next.history.length - 1],
        uci: toUci(move),
        fenBefore: game.fen,
        fenAfter: next.fen,
        status: next.status,
      });
      game = next;
    }
  }
  if (plies.length === 0) throw new Error('There are no moves in this PGN.');
  addTimeSpent(plies, headers.TimeControl);
  return { headers, startFen, plies };
}

/** "600+5" is ten minutes, plus five seconds a move. */
function addTimeSpent(plies: Ply[], timeControl = ''): void {
  const match = timeControl.match(/^(\d+)(?:\+(\d+))?$/);
  if (!match) return;
  const increment = Number(match[2] ?? 0);
  plies.forEach((ply, i) => {
    const before = i < 2 ? Number(match[1]) : plies[i - 2].clock;
    if (ply.clock === undefined || before === undefined) return;
    ply.spent = Math.max(0, before + increment - ply.clock);
  });
}

/** Finds the legal move that standard notation such as "Nbd7" stands for. */
export function findSan(position: Position, san: string): Move | null {
  const text = san.replace(/[+#!?]+$/, '').replace(/0/g, 'O');
  const moves = legalMoves(position);
  if (text === 'O-O' || text === 'O-O-O') {
    const file = text === 'O-O' ? 6 : 2;
    return (
      moves.find((m) => m.kind === 'castle' && fileOf(m.to) === file) ?? null
    );
  }
  const parts = text.match(
    /^([KQRBN])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([QRBN]))?$/,
  );
  if (!parts) return null;
  const [, piece, file, rank, to, promotion] = parts;
  const type = piece ? typeOf(charToPiece(piece)) : PAWN;
  const promoted = promotion ? typeOf(charToPiece(promotion)) : EMPTY;
  const matches = moves.filter(
    (move) =>
      typeOf(move.piece) === type &&
      move.to === parseSquare(to) &&
      move.promotion === promoted &&
      (!file || 'abcdefgh'[fileOf(move.from)] === file) &&
      (!rank || rankOf(move.from) + 1 === Number(rank)),
  );
  return matches.length === 1 ? matches[0] : null;
}

/** Engine notation: from-square, to-square, then any promotion ("e7e8q"). */
export const toUci = (move: Move): string =>
  squareName(move.from) +
  squareName(move.to) +
  (move.promotion ? pieceToChar(move.promotion).toLowerCase() : '');

export const findUci = (position: Position, uci: string): Move | null =>
  legalMoves(position).find((move) => toUci(move) === uci) ?? null;
