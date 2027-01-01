/** What the engine thinks, always from the side to move's point of view. */
export interface Evaluation {
  /** Hundredths of a pawn. Absent when there is a forced mate. */
  cp?: number;
  /** Moves to mate. Negative (or 0, already mated) when being mated. */
  mate?: number;
  /** The best moves for both sides from here, in engine notation. */
  line: string[];
}

/**
 * The side to move's chance of winning, from 0 to 100. A pawn matters a lot in
 * a level game and very little in a won one, so moves are judged on this and
 * not on pawns. The curve is the one Lichess fitted to real games.
 */
export function winChance({ cp = 0, mate }: Evaluation): number {
  if (mate !== undefined) return mate > 0 ? 100 : 0;
  return 100 / (1 + Math.exp(-0.00368208 * cp));
}
