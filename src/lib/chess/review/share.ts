// A whole game inside a link, after the "#". Browsers keep that part to themselves, so no server ever sees it.
import { START_FEN, parseFen } from '../rules/fen';
import { PAWN, typeOf } from '../rules/pieces';
import { parseSquare, squareName, toSquare } from '../rules/squares';
import { playMove, startGame } from '../rules/game';
import type { Side } from './games';
import { findUci, type ParsedGame, type Ply } from './pgn';

/** One letter for each of the 64 squares, all safe in a link. */
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

const toLetter = (square: string) => LETTERS[(Number(square[1]) - 1) * 8 + square.charCodeAt(0) - 97];
const toName = (letter: string) => {
  const index = LETTERS.indexOf(letter);
  if (index < 0) throw new Error('Not a square');
  return squareName(toSquare(index % 8, Math.floor(index / 8)));
};

/** Two letters a move, and a third when a pawn promotes. */
export function gameHash({ plies, startFen }: Pick<ParsedGame, 'plies' | 'startFen'>, side: Side): string {
  const moves = plies.map(({ uci }) => toLetter(uci.slice(0, 2)) + toLetter(uci.slice(2, 4)) + uci.slice(4)).join('');
  const start = startFen === START_FEN ? '' : `&from=${encodeURIComponent(startFen)}`;
  return `#${side}=${moves}${start}`;
}

export const isGameHash = (hash: string): boolean => /^#(white|black)=/.test(hash);

/** Throws when the link was cut short or changed. */
export function readGameHash(hash: string): { parsed: ParsedGame; youAre: Side } {
  const params = new URLSearchParams(hash.slice(1));
  const youAre: Side = params.has('white') ? 'white' : 'black';
  const text = params.get(youAre) ?? '';
  let game = startGame(params.get('from') ?? START_FEN);
  const startFen = game.fen;
  const plies: Ply[] = [];
  for (let at = 0; at < text.length; ) {
    let uci = toName(text[at]) + toName(text[at + 1]);
    at += 2;
    const position = parseFen(game.fen);
    const from = parseSquare(uci.slice(0, 2));
    const promotes = typeOf(position.board[from]) === PAWN && /[18]$/.test(uci);
    if (promotes) uci += text[at++];
    const move = findUci(position, uci);
    if (!move) throw new Error('Not a legal move');
    const next = playMove(game, move);
    plies.push({
      san: next.history[next.history.length - 1],
      uci,
      fenBefore: game.fen,
      fenAfter: next.fen,
      status: next.status,
    });
    game = next;
  }
  if (plies.length === 0) throw new Error('No moves');
  return { parsed: { headers: {}, startFen, plies }, youAre };
}
