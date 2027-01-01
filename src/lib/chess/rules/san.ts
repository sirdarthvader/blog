import { EMPTY, PAWN, pieceToChar, typeOf } from './pieces';
import { legalMoves } from './moves';
import { Move, Position } from './position';
import { fileOf, rankOf, squareName } from './squares';

const letter = (type: number): string => pieceToChar(type).toUpperCase();

/** Standard notation, such as "Nbd7" or "exd8=Q+". Call before the move. */
export function toSan(position: Position, move: Move): string {
  return describe(position, move) + checkSuffix(position, move);
}

function describe(position: Position, move: Move): string {
  if (move.kind === 'castle') return fileOf(move.to) === 6 ? 'O-O' : 'O-O-O';

  const target = (move.captured ? 'x' : '') + squareName(move.to);
  if (typeOf(move.piece) === PAWN) {
    const file = move.captured ? squareName(move.from)[0] : '';
    const promotion =
      move.promotion === EMPTY ? '' : `=${letter(move.promotion)}`;
    return file + target + promotion;
  }
  return letter(typeOf(move.piece)) + disambiguate(position, move) + target;
}

/** The least that tells this piece from its twins that could go there too. */
function disambiguate(position: Position, move: Move): string {
  const twins = legalMoves(position).filter(
    (other) =>
      other.piece === move.piece &&
      other.to === move.to &&
      other.from !== move.from,
  );
  if (twins.length === 0) return '';
  const [file, rank] = squareName(move.from);
  if (twins.every((twin) => fileOf(twin.from) !== fileOf(move.from))) {
    return file;
  }
  if (twins.every((twin) => rankOf(twin.from) !== rankOf(move.from))) {
    return rank;
  }
  return file + rank;
}

function checkSuffix(position: Position, move: Move): string {
  position.make(move);
  let suffix = '';
  if (position.inCheck()) suffix = legalMoves(position).length ? '+' : '#';
  position.unmake(move);
  return suffix;
}
