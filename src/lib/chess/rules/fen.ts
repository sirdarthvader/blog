import { BLACK, EMPTY, KING, WHITE, charToPiece, pieceToChar } from './pieces';
import {
  CASTLE_BLACK_KING,
  CASTLE_BLACK_QUEEN,
  CASTLE_WHITE_KING,
  CASTLE_WHITE_QUEEN,
  NO_SQUARE,
  Position,
} from './position';
import { SQUARES, parseSquare, squareName, toSquare } from './squares';

export const START_FEN =
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** Each castling right, and the king and rook squares it relies on. */
const CASTLING = [
  { char: 'K', bit: CASTLE_WHITE_KING, king: 'e1', rook: 'h1' },
  { char: 'Q', bit: CASTLE_WHITE_QUEEN, king: 'e1', rook: 'a1' },
  { char: 'k', bit: CASTLE_BLACK_KING, king: 'e8', rook: 'h8' },
  { char: 'q', bit: CASTLE_BLACK_QUEEN, king: 'e8', rook: 'a8' },
];

export function parseFen(fen: string): Position {
  const fail = (why: string): never => {
    throw new Error(`Invalid FEN "${fen}": ${why}`);
  };
  const [placement, turn, castling, enPassant, halfmove = '0', fullmove = '1'] =
    fen.trim().split(/\s+/);
  const position = new Position();

  const rows = placement.split('/');
  if (rows.length !== 8) fail('expected 8 ranks');
  if (/[^1-8pnbrqk/]/i.test(placement)) fail('unknown piece');
  rows.forEach((row, i) => {
    let file = 0;
    for (const char of row) {
      if (/[1-8]/.test(char)) file += Number(char);
      else if (file < 8)
        position.put(charToPiece(char), toSquare(file++, 7 - i));
      else fail(`rank ${8 - i} is too long`);
    }
    if (file !== 8) fail(`rank ${8 - i} does not have 8 squares`);
  });
  for (const king of [KING | WHITE, KING | BLACK]) {
    const count = SQUARES.filter((s) => position.board[s] === king).length;
    if (count !== 1) fail('each side needs exactly one king');
  }

  if (turn !== 'w' && turn !== 'b') fail('side to move must be w or b');
  position.turn = turn === 'w' ? WHITE : BLACK;

  if (!/^(-|[KQkq]+)$/.test(castling ?? '')) fail('bad castling rights');
  for (const { char, bit, king, rook } of CASTLING) {
    if (!castling.includes(char)) continue;
    const isWhite = char === char.toUpperCase();
    const at = (name: string) => position.board[parseSquare(name)];
    if (
      at(king) !== charToPiece(isWhite ? 'K' : 'k') ||
      at(rook) !== charToPiece(isWhite ? 'R' : 'r')
    ) {
      fail(`castling right ${char} needs its king and rook at home`);
    }
    position.castling |= bit;
  }

  if (!/^(-|[a-h][36])$/.test(enPassant ?? '')) fail('bad en passant square');
  position.enPassant = enPassant === '-' ? NO_SQUARE : parseSquare(enPassant);

  if (!/^\d+$/.test(halfmove) || !/^\d+$/.test(fullmove)) fail('bad counters');
  position.halfmoveClock = Number(halfmove);
  position.fullmove = Number(fullmove);
  return position;
}

export function toFen(position: Position): string {
  const rows: string[] = [];
  for (let rank = 7; rank >= 0; rank--) {
    let row = '';
    for (let file = 0; file < 8; file++) {
      const piece = position.board[toSquare(file, rank)];
      row += piece === EMPTY ? '1' : pieceToChar(piece);
    }
    rows.push(row.replace(/1+/g, (gap) => String(gap.length)));
  }
  const castling = CASTLING.filter(({ bit }) => position.castling & bit)
    .map(({ char }) => char)
    .join('');
  return [
    rows.join('/'),
    position.turn === WHITE ? 'w' : 'b',
    castling || '-',
    position.enPassant === NO_SQUARE ? '-' : squareName(position.enPassant),
    position.halfmoveClock,
    position.fullmove,
  ].join(' ');
}
