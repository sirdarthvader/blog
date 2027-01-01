import { parseFen, toFen } from './fen';
import { legalMoves } from './moves';
import { BISHOP, EMPTY, KING, KNIGHT, typeOf } from './pieces';
import { Move, NO_SQUARE, Position } from './position';
import { toSan } from './san';
import { SQUARES, fileOf, rankOf } from './squares';

export type GameStatus =
  | 'playing'
  | 'checkmate'
  | 'stalemate'
  | 'insufficientMaterial'
  | 'fiftyMoves'
  | 'repetition';

/** An immutable snapshot, so it can be held directly in React state. */
export interface Game {
  fen: string;
  status: GameStatus;
  /** Moves so far, in standard notation. */
  history: readonly string[];
  lastMove: Move | null;
  /** One key per position reached, to spot repetition. */
  keys: readonly string[];
}

export function startGame(fen: string): Game {
  const position = parseFen(fen);
  const keys = [positionKey(position)];
  return {
    fen: toFen(position),
    status: statusOf(position, keys),
    history: [],
    lastMove: null,
    keys,
  };
}

/** Plays a move that came from legalMoves() for this game's position. */
export function playMove(game: Game, move: Move): Game {
  const position = parseFen(game.fen);
  const san = toSan(position, move);
  position.make(move);
  const keys = [...game.keys, positionKey(position)];
  return {
    fen: toFen(position),
    status: statusOf(position, keys),
    history: [...game.history, san],
    lastMove: move,
    keys,
  };
}

function statusOf(position: Position, keys: readonly string[]): GameStatus {
  if (legalMoves(position).length === 0) {
    return position.inCheck() ? 'checkmate' : 'stalemate';
  }
  if (hasInsufficientMaterial(position)) return 'insufficientMaterial';
  if (position.halfmoveClock >= 100) return 'fiftyMoves';
  const current = keys[keys.length - 1];
  if (keys.filter((key) => key === current).length >= 3) return 'repetition';
  return 'playing';
}

/**
 * Two positions are "the same" when the same moves are available, so an en
 * passant square only counts if a pawn can really capture there.
 */
function positionKey(position: Position): string {
  const [placement, turn, castling, enPassant] = toFen(position).split(' ');
  const canCapture =
    position.enPassant !== NO_SQUARE &&
    legalMoves(position).some((move) => move.kind === 'enPassant');
  return [placement, turn, castling, canCapture ? enPassant : '-'].join(' ');
}

/** True when no sequence of moves could give checkmate. */
export function hasInsufficientMaterial(position: Position): boolean {
  let knights = 0;
  const bishopShades: number[] = [];
  for (const square of SQUARES) {
    const piece = position.board[square];
    if (piece === EMPTY || typeOf(piece) === KING) continue;
    if (typeOf(piece) === KNIGHT) knights++;
    else if (typeOf(piece) === BISHOP) {
      bishopShades.push((fileOf(square) + rankOf(square)) % 2);
    } else return false;
  }
  if (knights > 0) return knights === 1 && bishopShades.length === 0;
  return bishopShades.every((shade) => shade === bishopShades[0]);
}
