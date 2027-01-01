import type { Ply } from './pgn';
import { Evaluation, winChance } from './score';

export type Grade =
  | 'best'
  | 'good'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder'
  | 'missedMate';

export interface GradedMove {
  grade: Grade;
  /** The mover's winning chances, 0 to 100, before and after the move. */
  before: number;
  after: number;
}

/** Longer mates than this are not something to blame yourself for missing. */
const MATE_WORTH_SEEING = 3;

/** An evaluation when the rules already decide the position, else null. */
export function settledEvaluation(
  ply: Ply,
  isLast: boolean,
): Evaluation | null {
  if (ply.status === 'checkmate') return { mate: 0, line: [] };
  if (ply.status === 'stalemate' || ply.status === 'insufficientMaterial') {
    return { cp: 0, line: [] };
  }
  // These two only end the game if the players stopped there.
  if (isLast && ply.status !== 'playing') return { cp: 0, line: [] };
  return null;
}

export function gradeMove(
  uci: string,
  before: Evaluation,
  after: Evaluation,
): GradedMove {
  const chances = {
    before: winChance(before),
    after: 100 - winChance(after),
  };
  const loss = chances.before - chances.after;
  const grade = (): Grade => {
    if (uci === before.line[0]) return 'best';
    if (missedMate(before, after)) return 'missedMate';
    if (loss >= 20) return 'blunder';
    if (loss >= 10) return 'mistake';
    if (loss >= 5) return 'inaccuracy';
    return 'good';
  };
  return { grade: grade(), ...chances };
}

function missedMate(before: Evaluation, after: Evaluation): boolean {
  const { mate } = before;
  if (mate === undefined || mate < 1 || mate > MATE_WORTH_SEEING) return false;
  const delivered = after.mate === 0;
  const stillForced = after.mate !== undefined && after.mate < 0;
  // Playing on when mate in one is there is always worth pointing out.
  return !delivered && (mate === 1 || !stillForced);
}

/** Moves the replay stops on. Inaccuracies are marked but do not interrupt. */
export const stopsReplay = (grade: Grade): boolean =>
  grade === 'mistake' || grade === 'blunder' || grade === 'missedMate';

export const hasLesson = (grade: Grade): boolean =>
  stopsReplay(grade) || grade === 'inaccuracy';
