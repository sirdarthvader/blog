import {
  BLACK,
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
} from './pieces';
import { BOARD_SIZE, isOnBoard } from './squares';

export const CASTLE_WHITE_KING = 1;
export const CASTLE_WHITE_QUEEN = 2;
export const CASTLE_BLACK_KING = 4;
export const CASTLE_BLACK_QUEEN = 8;

export const NO_SQUARE = -1;

export interface Move {
  from: number;
  to: number;
  piece: number;
  /** The piece taken, or EMPTY. For en passant this is the passed pawn. */
  captured: number;
  /** Piece type a pawn becomes, or EMPTY. */
  promotion: number;
  kind: 'normal' | 'doublePush' | 'enPassant' | 'castle';
}

/** What a move destroys, and so what unmake() needs to put back. */
interface Undo {
  castling: number;
  enPassant: number;
  halfmoveClock: number;
}

const UP = 16;
const RIGHT = 1;

export const KNIGHT_STEPS = [33, 31, 18, 14, -33, -31, -18, -14];
export const BISHOP_STEPS = [UP + RIGHT, UP - RIGHT, -UP + RIGHT, -UP - RIGHT];
export const ROOK_STEPS = [UP, -UP, RIGHT, -RIGHT];
export const KING_STEPS = [...ROOK_STEPS, ...BISHOP_STEPS];

/** Moving from, or capturing on, these squares ends a castling right. */
const CASTLING_LOST: Record<number, number> = {
  0x00: CASTLE_WHITE_QUEEN,
  0x04: CASTLE_WHITE_KING | CASTLE_WHITE_QUEEN,
  0x07: CASTLE_WHITE_KING,
  0x70: CASTLE_BLACK_QUEEN,
  0x74: CASTLE_BLACK_KING | CASTLE_BLACK_QUEEN,
  0x77: CASTLE_BLACK_KING,
};

/**
 * A mutable chess position. The search plays and takes back moves on a single
 * instance, which is far cheaper than copying the board at every node.
 */
export class Position {
  readonly board = new Uint8Array(BOARD_SIZE);
  turn: Color = WHITE;
  castling = 0;
  /** Square a pawn just skipped over, or NO_SQUARE. */
  enPassant = NO_SQUARE;
  /** Half-moves since the last capture or pawn move (100 = draw). */
  halfmoveClock = 0;
  fullmove = 1;

  private readonly kings = { [WHITE]: NO_SQUARE, [BLACK]: NO_SQUARE };
  private readonly undos: Undo[] = [];

  put(piece: number, square: number): void {
    this.board[square] = piece;
    if (typeOf(piece) === KING) this.kings[colorOf(piece)] = square;
  }

  kingSquare(color: Color): number {
    return this.kings[color];
  }

  inCheck(color: Color = this.turn): boolean {
    return this.isAttacked(this.kings[color], opposite(color));
  }

  /** Looks outward from `square` for a `by` piece that could capture on it. */
  isAttacked(square: number, by: Color): boolean {
    const { board } = this;

    const towardAttacker = by === WHITE ? -UP : UP;
    for (const side of [-RIGHT, RIGHT]) {
      const from = square + towardAttacker + side;
      if (isOnBoard(from) && board[from] === (PAWN | by)) return true;
    }
    for (const step of KNIGHT_STEPS) {
      const from = square + step;
      if (isOnBoard(from) && board[from] === (KNIGHT | by)) return true;
    }
    for (const step of KING_STEPS) {
      const from = square + step;
      if (isOnBoard(from) && board[from] === (KING | by)) return true;
    }
    return (
      this.sliderAttacks(square, by, ROOK_STEPS, ROOK) ||
      this.sliderAttacks(square, by, BISHOP_STEPS, BISHOP)
    );
  }

  private sliderAttacks(
    square: number,
    by: Color,
    steps: number[],
    type: number,
  ): boolean {
    for (const step of steps) {
      let from = square + step;
      while (isOnBoard(from) && this.board[from] === EMPTY) from += step;
      if (!isOnBoard(from)) continue;
      const piece = this.board[from];
      if (piece === (type | by) || piece === (QUEEN | by)) return true;
    }
    return false;
  }

  make(move: Move): void {
    const { board, turn } = this;
    const { from, to, piece, kind } = move;

    this.undos.push({
      castling: this.castling,
      enPassant: this.enPassant,
      halfmoveClock: this.halfmoveClock,
    });

    board[from] = EMPTY;
    if (kind === 'enPassant') board[pawnPassedAt(to, turn)] = EMPTY;
    this.put(move.promotion ? move.promotion | turn : piece, to);
    if (kind === 'castle') {
      const rook = castlingRook(to);
      board[rook.to] = board[rook.from];
      board[rook.from] = EMPTY;
    }

    this.castling &= ~((CASTLING_LOST[from] ?? 0) | (CASTLING_LOST[to] ?? 0));
    this.enPassant = kind === 'doublePush' ? (from + to) / 2 : NO_SQUARE;
    const resetsClock = typeOf(piece) === PAWN || move.captured !== EMPTY;
    this.halfmoveClock = resetsClock ? 0 : this.halfmoveClock + 1;
    if (turn === BLACK) this.fullmove++;
    this.turn = opposite(turn);
  }

  /** Takes back `move`, which must be the last one made. */
  unmake(move: Move): void {
    const undo = this.undos.pop();
    if (!undo) throw new Error('No move to take back');
    const { board } = this;
    const { from, to, piece, captured, kind } = move;

    this.turn = opposite(this.turn);
    if (this.turn === BLACK) this.fullmove--;
    this.castling = undo.castling;
    this.enPassant = undo.enPassant;
    this.halfmoveClock = undo.halfmoveClock;

    this.put(piece, from);
    if (kind === 'enPassant') {
      board[to] = EMPTY;
      board[pawnPassedAt(to, this.turn)] = captured;
    } else {
      board[to] = captured;
    }
    if (kind === 'castle') {
      const rook = castlingRook(to);
      board[rook.from] = board[rook.to];
      board[rook.to] = EMPTY;
    }
  }
}

/** Where the captured pawn stands when `mover` captures en passant on `to`. */
const pawnPassedAt = (to: number, mover: Color): number =>
  mover === WHITE ? to - UP : to + UP;

/** The rook's half of castling, given where the king lands. */
const castlingRook = (kingTo: number): { from: number; to: number } =>
  (kingTo & 7) === 6
    ? { from: kingTo + 1, to: kingTo - 1 }
    : { from: kingTo - 2, to: kingTo + 1 };
