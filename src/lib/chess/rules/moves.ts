import {
  BISHOP,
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
} from './pieces';
import {
  BISHOP_STEPS,
  CASTLE_BLACK_KING,
  CASTLE_BLACK_QUEEN,
  CASTLE_WHITE_KING,
  CASTLE_WHITE_QUEEN,
  KING_STEPS,
  KNIGHT_STEPS,
  Move,
  Position,
  ROOK_STEPS,
} from './position';
import { SQUARES, isOnBoard, rankOf } from './squares';

const PROMOTIONS = [QUEEN, ROOK, BISHOP, KNIGHT];

/** Every legal move for the side to move. */
export function legalMoves(position: Position): Move[] {
  const mover = position.turn;
  return pseudoLegalMoves(position).filter((move) => {
    // Pins, checks and en passant discoveries all reduce to one question:
    // after the move, can my king be captured?
    position.make(move);
    const legal = !position.inCheck(mover);
    position.unmake(move);
    return legal;
  });
}

/** Moves that follow how pieces move, but may leave the king in check. */
function pseudoLegalMoves(position: Position): Move[] {
  const moves: Move[] = [];
  for (const from of SQUARES) {
    const piece = position.board[from];
    if (piece === EMPTY || colorOf(piece) !== position.turn) continue;
    switch (typeOf(piece)) {
      case PAWN:
        addPawnMoves(position, from, moves);
        break;
      case KNIGHT:
        addSteps(position, from, KNIGHT_STEPS, false, moves);
        break;
      case BISHOP:
        addSteps(position, from, BISHOP_STEPS, true, moves);
        break;
      case ROOK:
        addSteps(position, from, ROOK_STEPS, true, moves);
        break;
      case QUEEN:
        addSteps(position, from, KING_STEPS, true, moves);
        break;
      case KING:
        addSteps(position, from, KING_STEPS, false, moves);
        addCastling(position, from, moves);
        break;
    }
  }
  return moves;
}

function addSteps(
  { board, turn }: Position,
  from: number,
  steps: number[],
  slides: boolean,
  moves: Move[],
): void {
  for (const step of steps) {
    for (let to = from + step; isOnBoard(to); to += step) {
      const captured = board[to];
      if (captured !== EMPTY && colorOf(captured) === turn) break;
      moves.push(normalMove(board[from], from, to, captured));
      if (captured !== EMPTY || !slides) break;
    }
  }
}

function addPawnMoves(position: Position, from: number, moves: Move[]): void {
  const { board, turn, enPassant } = position;
  const piece = board[from];
  const forward = turn === WHITE ? 16 : -16;
  const startRank = turn === WHITE ? 1 : 6;
  const lastRank = turn === WHITE ? 7 : 0;

  const add = (to: number, captured: number) => {
    const move = normalMove(piece, from, to, captured);
    if (rankOf(to) !== lastRank) moves.push(move);
    else for (const promotion of PROMOTIONS) moves.push({ ...move, promotion });
  };

  const one = from + forward;
  if (isOnBoard(one) && board[one] === EMPTY) {
    add(one, EMPTY);
    const two = one + forward;
    if (rankOf(from) === startRank && board[two] === EMPTY) {
      moves.push({
        ...normalMove(piece, from, two, EMPTY),
        kind: 'doublePush',
      });
    }
  }

  for (const to of [one - 1, one + 1]) {
    if (!isOnBoard(to)) continue;
    const target = board[to];
    if (target !== EMPTY) {
      if (colorOf(target) !== turn) add(to, target);
    } else if (to === enPassant) {
      const captured = PAWN | opposite(turn);
      moves.push({
        ...normalMove(piece, from, to, captured),
        kind: 'enPassant',
      });
    }
  }
}

function addCastling(position: Position, from: number, moves: Move[]): void {
  const { board, turn, castling } = position;
  const enemy = opposite(turn);
  const [kingSide, queenSide] =
    turn === WHITE
      ? [CASTLE_WHITE_KING, CASTLE_WHITE_QUEEN]
      : [CASTLE_BLACK_KING, CASTLE_BLACK_QUEEN];
  if (!(castling & (kingSide | queenSide)) || position.inCheck()) return;

  const isEmpty = (...squares: number[]) =>
    squares.every((square) => board[square] === EMPTY);
  // The king may not pass through an attacked square. Landing on one is
  // already ruled out by the legality check every move goes through.
  const add = (step: number) => {
    if (position.isAttacked(from + step, enemy)) return;
    const move = normalMove(board[from], from, from + 2 * step, EMPTY);
    moves.push({ ...move, kind: 'castle' });
  };

  if (castling & kingSide && isEmpty(from + 1, from + 2)) add(1);
  if (castling & queenSide && isEmpty(from - 1, from - 2, from - 3)) add(-1);
}

const normalMove = (
  piece: number,
  from: number,
  to: number,
  captured: number,
): Move => ({ from, to, piece, captured, promotion: EMPTY, kind: 'normal' });
