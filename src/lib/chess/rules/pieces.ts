/**
 * A piece is one small number: its type (1-6) plus its colour bit (0 or 8).
 * 0 means "empty square".
 */
export const EMPTY = 0;

export const PAWN = 1;
export const KNIGHT = 2;
export const BISHOP = 3;
export const ROOK = 4;
export const QUEEN = 5;
export const KING = 6;

export const WHITE = 0;
export const BLACK = 8;
export type Color = typeof WHITE | typeof BLACK;

export const typeOf = (piece: number): number => piece & 7;
export const colorOf = (piece: number): Color => (piece & 8) as Color;
export const opposite = (color: Color): Color =>
  color === WHITE ? BLACK : WHITE;

const LETTERS = ' pnbrqk';

export const pieceToChar = (piece: number): string => {
  const letter = LETTERS[typeOf(piece)];
  return colorOf(piece) === WHITE ? letter.toUpperCase() : letter;
};

export const charToPiece = (char: string): number => {
  const type = char === ' ' ? -1 : LETTERS.indexOf(char.toLowerCase());
  if (type < 1) throw new Error(`Unknown piece "${char}"`);
  return type | (char === char.toLowerCase() ? BLACK : WHITE);
};
