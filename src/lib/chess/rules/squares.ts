/**
 * "0x88" board: 16 columns by 8 rows, of which only the left 8 columns are
 * real. A square is `rank * 16 + file`, so a1 = 0, h1 = 7, a2 = 16, h8 = 119.
 *
 * The unused half makes falling off the board cheap to detect: any index that
 * leaves the real board has a bit of 0x88 set.
 */
export const BOARD_SIZE = 128;

export const isOnBoard = (square: number): boolean => (square & 0x88) === 0;
export const fileOf = (square: number): number => square & 7;
export const rankOf = (square: number): number => square >> 4;
export const toSquare = (file: number, rank: number): number =>
  rank * 16 + file;

export const squareName = (square: number): string =>
  'abcdefgh'[fileOf(square)] + (rankOf(square) + 1);

export const parseSquare = (name: string): number => {
  if (!/^[a-h][1-8]$/.test(name)) throw new Error(`Unknown square "${name}"`);
  return toSquare(name.charCodeAt(0) - 97, Number(name[1]) - 1);
};

/** Every real square, a1 to h8. */
export const SQUARES: readonly number[] = Array.from(
  { length: BOARD_SIZE },
  (_, i) => i,
).filter(isOnBoard);
