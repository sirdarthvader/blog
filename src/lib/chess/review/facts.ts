import { legalMoves } from '../rules/moves';
import {
  BISHOP,
  Color,
  EMPTY,
  KING,
  KNIGHT,
  PAWN,
  QUEEN,
  ROOK,
  WHITE,
  colorOf,
  opposite,
  typeOf,
} from '../rules/pieces';
import {
  BISHOP_STEPS,
  KING_STEPS,
  KNIGHT_STEPS,
  Move,
  Position,
  ROOK_STEPS,
} from '../rules/position';
import { SQUARES, isOnBoard, rankOf, squareName } from '../rules/squares';

const NAMES: Record<number, string> = {
  [PAWN]: 'pawn',
  [KNIGHT]: 'knight',
  [BISHOP]: 'bishop',
  [ROOK]: 'rook',
  [QUEEN]: 'queen',
  [KING]: 'king',
};

export const pieceName = (piece: number): string => NAMES[typeOf(piece)];

/** The values every beginner's book gives, in pawns. */
const WORTH: Record<number, number> = {
  [PAWN]: 1,
  [KNIGHT]: 3,
  [BISHOP]: 3,
  [ROOK]: 5,
  [QUEEN]: 9,
  [KING]: 100,
};

export const worth = (piece: number): number => WORTH[typeOf(piece)] ?? 0;

export const nameAt = (position: Position, square: number): string =>
  `${pieceName(position.board[square])} on ${squareName(square)}`;

/** Squares the piece on `from` bears on, whoever stands there. */
export function attacksFrom({ board }: Position, from: number): number[] {
  const piece = board[from];
  const reach = (steps: number[], slides: boolean): number[] => {
    const squares: number[] = [];
    for (const step of steps) {
      for (let to = from + step; isOnBoard(to); to += step) {
        squares.push(to);
        if (!slides || board[to] !== EMPTY) break;
      }
    }
    return squares;
  };
  switch (typeOf(piece)) {
    case PAWN:
      return reach(colorOf(piece) === WHITE ? [15, 17] : [-15, -17], false);
    case KNIGHT:
      return reach(KNIGHT_STEPS, false);
    case BISHOP:
      return reach(BISHOP_STEPS, true);
    case ROOK:
      return reach(ROOK_STEPS, true);
    case QUEEN:
      return reach(KING_STEPS, true);
    case KING:
      return reach(KING_STEPS, false);
    default:
      return [];
  }
}

export const piecesOf = (position: Position, color: Color): number[] =>
  SQUARES.filter(
    (s) => position.board[s] !== EMPTY && colorOf(position.board[s]) === color,
  );

export const attackersOf = (
  position: Position,
  square: number,
  by: Color,
): number[] =>
  piecesOf(position, by).filter((from) =>
    attacksFrom(position, from).includes(square),
  );

/**
 * Enemy pieces the side `by` could profit from taking: nothing guards them, or
 * something cheaper attacks them. Pawns are left out as noise.
 */
export function looseTargets(position: Position, by: Color): number[] {
  const enemy = opposite(by);
  return piecesOf(position, enemy).filter((square) => {
    const piece = position.board[square];
    if (typeOf(piece) === KING || typeOf(piece) === PAWN) return false;
    const attackers = attackersOf(position, square, by);
    if (attackers.length === 0) return false;
    return (
      attackersOf(position, square, enemy).length === 0 ||
      attackers.some((a) => worth(position.board[a]) < worth(piece))
    );
  });
}

/** Legal moves that give check. */
export const checkingMoves = (position: Position): Move[] =>
  legalMoves(position).filter((move) => {
    position.make(move);
    const check = position.inCheck();
    position.unmake(move);
    return check;
  });

/** Why the side to move, which is checkmated, has no way out. */
export function whyMate(position: Position): string {
  const loser = position.turn;
  const winner = opposite(loser);
  const king = position.kingSquare(loser);
  const [checker] = attackersOf(position, king, winner);
  const name = pieceName(position.board[checker]);
  const reasons: string[] = [];

  const kingCouldTake = attacksFrom(position, king).includes(checker);
  if (kingCouldTake) {
    const [guard] = attackersOf(position, checker, winner);
    reasons.push(
      `The king can't take the ${name}, because the ${nameAt(position, guard)} protects it.`,
    );
  }
  const homeRank = loser === WHITE ? 0 : 7;
  const forward = loser === WHITE ? 16 : -16;
  const inFront = [15, 16, 17]
    .map((step) => king + Math.sign(forward) * step)
    .filter(isOnBoard);
  const shutIn =
    rankOf(king) === homeRank &&
    rankOf(checker) === homeRank &&
    inFront.every((s) => position.board[s] === (PAWN | loser));
  reasons.push(
    shutIn
      ? 'The king is shut in behind its own pawns. This is a back-rank mate.'
      : `${kingCouldTake ? 'Every other square' : 'Every square'} around the king is covered or blocked.`,
  );
  return reasons.join(' ');
}
