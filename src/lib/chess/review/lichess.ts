import { MAX_GAMES, speedText, type Get, type PlayedGame } from './games';

interface ApiSide {
  user?: { name: string };
  rating?: number;
  /** Set when this side was the computer. */
  aiLevel?: number;
}

export interface LichessGame {
  id: string;
  variant: string;
  lastMoveAt: number;
  pgn?: string;
  winner?: 'white' | 'black';
  clock?: { initial: number; increment: number };
  players: { white: ApiSide; black: ApiSide };
}

export async function fetchLichessGames(username: string, get: Get): Promise<PlayedGame[]> {
  const options = new URLSearchParams({
    max: String(MAX_GAMES),
    pgnInJson: 'true',
    clocks: 'true',
    opening: 'true',
    // Leaves out the variants.
    perfType: 'ultraBullet,bullet,blitz,rapid,classical,correspondence',
  });
  const response = await get(`https://lichess.org/api/games/user/${encodeURIComponent(username)}?${options}`, {
    Accept: 'application/x-ndjson',
  });
  // One game per line.
  const lines = (await response.text()).split('\n').filter(Boolean);
  // Lichess may send more than it was asked for.
  return toGames(lines.map((line) => JSON.parse(line)), username).slice(0, MAX_GAMES);
}

export function toGames(games: LichessGame[], username: string): PlayedGame[] {
  const me = username.trim().toLowerCase();
  return games
    .filter((game) => game.variant === 'standard' && game.pgn)
    .map((game): PlayedGame => {
      const youAre = game.players.white.user?.name.toLowerCase() === me ? 'white' : 'black';
      const them = game.players[youAre === 'white' ? 'black' : 'white'];
      return {
        id: `https://lichess.org/${game.id}`,
        pgn: game.pgn ?? '',
        playedAt: new Date(game.lastMoveAt),
        speed: game.clock ? speedText(game.clock.initial, game.clock.increment) : 'Daily',
        youAre,
        opponent: them.user?.name ?? (them.aiLevel ? `Computer level ${them.aiLevel}` : 'Anonymous'),
        opponentRating: them.rating,
        outcome: !game.winner ? 'drew' : game.winner === youAre ? 'won' : 'lost',
      };
    });
}
