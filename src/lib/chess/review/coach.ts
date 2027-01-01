import { parseFen, toFen } from '../rules/fen';
import { legalMoves } from '../rules/moves';
import { EMPTY, KING, PAWN, colorOf, opposite, typeOf } from '../rules/pieces';
import type { Color } from '../rules/pieces';
import type { Move, Position } from '../rules/position';
import { fileOf, parseSquare, squareName } from '../rules/squares';
import { toSan } from '../rules/san';
import {
  attacksFrom,
  attackersOf,
  checkingMoves,
  looseTargets,
  nameAt,
  pieceName,
  whyMate,
  worth,
} from './facts';
import type { GradedMove } from './grade';
import { Ply, findUci } from './pgn';
import type { Evaluation } from './score';

/** One move of a line the board acts out. */
export interface Step {
  san: string;
  from: string;
  to: string;
  fenAfter: string;
  byYou: boolean;
  /** The piece type taken, or EMPTY. */
  captured: number;
  caption: string;
}

export type Theme =
  | 'missedMate'
  | 'allowedMate'
  | 'stalemate'
  | 'lostMaterial'
  | 'missedMaterial'
  | 'position';

export interface Lesson {
  theme: Theme;
  headline: string;
  /** What the move allowed: the move itself, then the best replies. */
  problem: { text: string; steps: Step[] };
  /** The question that would have found the better move. */
  think: {
    question: string;
    hint: string;
    arrows: { from: string; to: string }[];
    rings: string[];
  };
  /** The better move, acted out from the position you had. */
  better: { text: string; steps: Step[] };
}

const MAX_STEPS = 7;

/** Turns the engine's numbers for one of your moves into a lesson. */
export function teach(
  ply: Ply,
  before: Evaluation,
  after: Evaluation,
  graded: GradedMove,
): Lesson {
  const position = parseFen(ply.fenBefore);
  const you = position.turn;
  const played = [ply.uci, ...after.line];
  const theirMate =
    after.mate !== undefined && after.mate > 0 ? after.mate : null;
  const yourMate =
    before.mate !== undefined && before.mate > 0 ? before.mate : null;
  const loss = settle(ply.fenBefore, played, theirMate !== null);
  const gain = settle(ply.fenBefore, before.line, yourMate !== null);
  const [best] = gain.steps;
  const isStalemate = ply.status === 'stalemate';

  const theme: Theme =
    graded.grade === 'missedMate'
      ? 'missedMate'
      : isStalemate
        ? 'stalemate'
        : theirMate !== null
          ? 'allowedMate'
          : loss.net < 0 && loss.net < gain.net
            ? 'lostMaterial'
            : gain.net > 0 && gain.net > loss.net
              ? 'missedMaterial'
              : 'position';

  const chances = `Your winning chances went from ${Math.round(graded.before)}% to ${Math.round(graded.after)}%.`;
  const lost = tradeText(loss);
  const reply = loss.steps[1];
  const problemSteps = loss.steps;

  const problemText = (() => {
    if (isStalemate) {
      return 'They have no legal move and are not in check. That is stalemate, so the game is a draw.';
    }
    if (theirMate !== null) {
      return theirMate === 1
        ? `${reply.san} is checkmate. ${chances}`
        : `Starting with ${reply.san}, they can force checkmate in ${theirMate} moves. ${chances}`;
    }
    const material =
      lost && loss.net < 0 ? `If they answer well, ${lost}. ` : '';
    if (theme === 'missedMate') {
      return `${material}${
        graded.after > 90
          ? 'You were still winning, but every extra move is another chance to slip.'
          : chances
      }`;
    }
    if (theme === 'missedMaterial') {
      return `Your move doesn't lose anything at once, but it lets a chance go. ${chances}`;
    }
    return material
      ? material + chances
      : `Nothing is lost straight away, but they get the better game. ${chances}`;
  })();

  return {
    theme,
    headline: headlineFor(theme, yourMate, theirMate, loss, gain),
    problem: { text: problemText, steps: problemSteps },
    think: thinkingFor(
      theme,
      position,
      you,
      best,
      theme === 'allowedMate' ? reply : costlyReply(loss),
      yourMate,
    ),
    better: {
      text: betterText(best, gain, yourMate, theme, graded.before),
      steps: gain.steps,
    },
  };
}

/**
 * The reply to point at. Lines often open with an even swap, so this looks for
 * the capture that takes what you end up losing.
 */
function costlyReply({ steps, lost }: Settled): Step | undefined {
  const theirs = steps.filter((step) => !step.byYou);
  const biggest = Math.max(0, ...lost.map(worth));
  const captures = theirs.filter(
    ({ captured }) => captured && worth(captured) === biggest,
  );
  return captures[captures.length - 1] ?? theirs[0];
}

function headlineFor(
  theme: Theme,
  yourMate: number | null,
  theirMate: number | null,
  loss: Settled,
  gain: Settled,
): string {
  switch (theme) {
    case 'missedMate':
      return `You missed checkmate in ${yourMate}`;
    case 'allowedMate':
      return `This allows checkmate in ${theirMate}`;
    case 'stalemate':
      return 'This is stalemate, so you only draw';
    case 'lostMaterial':
      return `This loses ${listPieces(loss.lost)}${
        loss.won.length ? ` for ${listPieces(loss.won)}` : ''
      }`;
    case 'missedMaterial':
      return `You could have won ${listPieces(gain.won)}${
        gain.lost.length ? ` for ${listPieces(gain.lost)}` : ''
      }`;
    case 'position':
      return 'There was a stronger move';
  }
}

/** What to look for on the board, using only what was there to see. */
function thinkingFor(
  theme: Theme,
  position: Position,
  you: Color,
  best: Step,
  reply: Step | undefined,
  yourMate: number | null,
): Lesson['think'] {
  const enemy = opposite(you);
  const toArrow = (move: Move) => ({
    from: squareName(move.from),
    to: squareName(move.to),
  });

  if (theme === 'missedMate') {
    const checks = checkingMoves(position);
    const bestChecks = checks.some(
      (m) => squareName(m.from) === best.from && squareName(m.to) === best.to,
    );
    const question =
      'What are all my checks? For each one: can the king move, can they block, can they take?';
    if (!bestChecks) {
      return {
        question:
          'Their king is nearly trapped. Which squares can it still go to, and can I take them away?',
        hint: 'The winning move is not a check. It closes the net first.',
        arrows: [],
        rings: [squareName(position.kingSquare(enemy))],
      };
    }
    const count =
      checks.length === 1
        ? 'You had one check'
        : `You had ${checks.length} checks`;
    return {
      question,
      hint: `${count}, shown by the arrows. ${
        yourMate === 1 ? 'One ends the game.' : 'One starts a forced checkmate.'
      }`,
      arrows: checks.map(toArrow),
      rings: [squareName(position.kingSquare(enemy))],
    };
  }

  if (theme === 'stalemate') {
    return {
      question:
        'After my move, does their king still have a square to go to, or is my move a check?',
      hint: 'When you are far ahead, ask this before every quiet move.',
      arrows: [],
      rings: [squareName(position.kingSquare(enemy))],
    };
  }

  if ((theme === 'allowedMate' || theme === 'lostMaterial') && reply) {
    // Your move may have changed what stands there, so check before pointing.
    const attacker = position.board[parseSquare(reply.from)];
    const wasThere = attacker !== EMPTY && colorOf(attacker) === enemy;
    const arrows = wasThere ? [{ from: reply.from, to: reply.to }] : [];
    if (theme === 'allowedMate') {
      return {
        question:
          'If I play this, what checks do they have? Can my king get out?',
        hint: `${
          wasThere ? 'The arrow is the move to be afraid of. ' : ''
        }Your king is ringed. Find a move that keeps it safe.`,
        arrows,
        rings: [squareName(position.kingSquare(you))],
      };
    }
    const piece = reply.captured ? pieceName(reply.captured) : 'piece';
    return {
      question: 'If I play this, what can they take? What can they check?',
      hint: wasThere
        ? `The arrow is the move that costs you a ${piece}. Find a move that deals with it.`
        : `You lose a ${piece} on the ringed square. Find a move that avoids that.`,
      arrows,
      rings: [reply.to],
    };
  }

  const targets = looseTargets(position, you).map(squareName);
  if (theme === 'missedMaterial') {
    return {
      question:
        'Which of their pieces are unprotected, or attacked by something cheaper?',
      hint: targets.length
        ? 'The ringed pieces are the ones to look at.'
        : 'Nothing hangs yet. Look for a check or a threat that wins something next move.',
      arrows: [],
      rings: targets,
    };
  }
  return {
    question:
      'What does their last move threaten? If nothing, which of my pieces is doing the least?',
    hint: 'The ringed piece is the one that wants to move.',
    arrows: [],
    rings: [best.from],
  };
}

function betterText(
  best: Step,
  gain: Settled,
  yourMate: number | null,
  theme: Theme,
  chance: number,
): string {
  if (yourMate !== null) {
    return yourMate === 1
      ? `${best.san} ends the game.`
      : `${best.san} forces checkmate in ${yourMate}.`;
  }
  if (theme === 'allowedMate') {
    return `${best.san} stops the checkmate and keeps your winning chances at ${Math.round(chance)}%.`;
  }
  const result = tradeText(gain);
  if (result) return `After ${best.san} and the best replies, ${result}.`;
  return theme === 'position'
    ? `${best.san} was the engine's choice. Watch how the next moves follow from it.`
    : `${best.san} keeps the material level through the best replies.`;
}

export interface Settled {
  steps: Step[];
  /** Pieces you win and lose, with equal swaps cancelled out. */
  won: number[];
  lost: number[];
  net: number;
}

/**
 * Plays out a line until the captures stop, and counts who came out ahead.
 * Stopping halfway through a swap would call every trade a disaster.
 */
export function settle(fen: string, line: string[], toMate = false): Settled {
  const position = parseFen(fen);
  const you = position.turn;
  const steps: Step[] = [];
  const won: number[] = [];
  const lost: number[] = [];
  const snapshots: { won: number[]; lost: number[]; quiet: boolean }[] = [];

  // One move further than is shown, to see whether a swap is still going on.
  for (const uci of line.slice(0, MAX_STEPS + 1)) {
    const move = findUci(position, uci);
    if (!move) break;
    const byYou = position.turn === you;
    const previous = snapshots[snapshots.length - 1];
    if (previous) previous.quiet = move.captured === EMPTY && !move.promotion;
    const caption = describeMove(position, move, byYou);
    const san = toSan(position, move);
    if (move.captured) (byYou ? won : lost).push(typeOf(move.captured));
    if (move.promotion) {
      (byYou ? won : lost).push(move.promotion);
      (byYou ? lost : won).push(PAWN);
    }
    position.make(move);
    steps.push({
      san,
      from: squareName(move.from),
      to: squareName(move.to),
      fenAfter: toFen(position),
      byYou,
      captured: typeOf(move.captured),
      caption,
    });
    snapshots.push({ won: [...won], lost: [...lost], quiet: true });
  }

  const result = (index: number): Settled => {
    const { won, lost } = cancelSwaps(snapshots[index]);
    const total = (pieces: number[]) =>
      pieces.reduce((sum, piece) => sum + worth(piece), 0);
    return {
      steps: steps.slice(0, index + 1),
      won,
      lost,
      net: total(won) - total(lost),
    };
  };
  if (steps.length === 0) return { steps, won: [], lost: [], net: 0 };
  if (toMate) return result(Math.min(steps.length, MAX_STEPS) - 1);

  const quiet = snapshots
    .slice(0, MAX_STEPS)
    .flatMap((snapshot, index) => (snapshot.quiet ? [index] : []));
  if (quiet.length === 0) return result(0);
  const final = result(quiet[quiet.length - 1]);
  // Show no more moves than it takes to reach that outcome, but always a few.
  const enough = quiet.find(
    (index) => index >= 2 && result(index).net === final.net,
  );
  return enough === undefined ? final : result(enough);
}

function cancelSwaps({ won, lost }: { won: number[]; lost: number[] }) {
  const left = [...lost];
  const kept = won.filter((piece) => {
    // A bishop for a knight is an even swap too.
    const match = left.findIndex((other) => worth(other) === worth(piece));
    if (match === -1) return true;
    left.splice(match, 1);
    return false;
  });
  return { won: kept, lost: left };
}

/** "you win a rook for a pawn", or '' when the material stays level. */
function tradeText({ won, lost }: Settled): string {
  if (won.length === 0 && lost.length === 0) return '';
  if (lost.length === 0) return `you win ${listPieces(won)}`;
  if (won.length === 0) return `you lose ${listPieces(lost)}`;
  return `you lose ${listPieces(lost)} and get ${listPieces(won)}`;
}

function listPieces(pieces: number[]): string {
  const counts = new Map<string, number>();
  for (const piece of [...pieces].sort((a, b) => worth(b) - worth(a))) {
    const name = pieceName(piece);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const parts = [...counts].map(([name, count]) =>
    count === 1 ? `a ${name}` : `${NUMBERS[count] ?? count} ${name}s`,
  );
  return parts.length > 1
    ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
    : parts[0];
}

const NUMBERS = ['', '', 'two', 'three', 'four', 'five'];

/** Says what a move does, using only facts read off the board. */
export function describeMove(
  position: Position,
  move: Move,
  byYou: boolean,
): string {
  const whose = byYou ? 'Your' : 'Their';
  const other = byYou ? 'their' : 'your';
  const mover = position.turn;
  const piece = pieceName(move.piece);
  const to = squareName(move.to);

  let text: string;
  if (move.kind === 'castle') {
    text = `${byYou ? 'You castle' : 'They castle'} ${fileOf(move.to) === 6 ? 'kingside' : 'queenside'}, tucking the king away`;
  } else if (move.kind === 'enPassant') {
    text = `${whose} pawn takes the pawn that just passed it (en passant)`;
  } else if (move.captured) {
    text = `${whose} ${piece} takes the ${pieceName(move.captured)} on ${to}`;
  } else {
    text = `${whose} ${piece} goes to ${to}`;
  }
  if (move.promotion) text += ` and becomes a ${pieceName(move.promotion)}`;

  position.make(move);
  try {
    if (position.inCheck()) {
      if (legalMoves(position).length === 0) {
        return `${text}. Checkmate. ${whyMate(position)}`;
      }
      text += ', with check';
    }
    const targets = attacksFrom(position, move.to).filter((square) => {
      const target = position.board[square];
      if (target === EMPTY || colorOf(target) === mover) return false;
      if (typeOf(target) === KING || typeOf(target) === PAWN) return false;
      const guarded = attackersOf(position, square, position.turn).length > 0;
      return !guarded || worth(target) > worth(position.board[move.to]);
    });
    if (targets.length > 0) {
      const names = targets.map((square) => nameAt(position, square));
      const list =
        names.length > 1
          ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
          : names[0];
      text += `. It now attacks ${other} ${list}`;
    }
    return `${text}.`;
  } finally {
    position.unmake(move);
  }
}
