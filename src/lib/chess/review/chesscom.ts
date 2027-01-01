import { MAX_GAMES, speedText, type Get, type PlayedGame } from './games';

const API = 'https://api.chess.com/pub/player';

interface ApiSide {
  username: string;
  rating: number;
  result: string;
}

export interface ApiGame {
  url: string;
  pgn?: string;
  end_time: number;
  time_control: string;
  rules: string;
  white: ApiSide;
  black: ApiSide;
}

/** One file per month with games in it. Someone who only plays variants may have years of them. */
const MAX_MONTHS = 12;

export async function fetchChessComGames(username: string, get: Get): Promise<PlayedGame[]> {
  const name = encodeURIComponent(username.toLowerCase());
  const { archives }: { archives: string[] } = await (await get(`${API}/${name}/games/archives`)).json();
  const games: PlayedGame[] = [];
  // One at a time, as Chess.com asks.
  for (const url of archives.reverse().slice(0, MAX_MONTHS)) {
    const month: { games: ApiGame[] } = await (await get(url)).json();
    games.push(...toGames(month.games, username));
    if (games.length >= MAX_GAMES) break;
  }
  return games.slice(0, MAX_GAMES);
}

/** Newest first, without variants such as Chess960 that have other rules. */
export function toGames(games: ApiGame[], username: string): PlayedGame[] {
  const me = username.trim().toLowerCase();
  return games
    .filter((game) => game.rules === 'chess' && game.pgn)
    .map((game): PlayedGame => {
      const youAre = game.white.username.toLowerCase() === me ? 'white' : 'black';
      const them = youAre === 'white' ? game.black : game.white;
      const clock = game.time_control.match(/^(\d+)(?:\+(\d+))?$/);
      return {
        id: game.url,
        pgn: game.pgn ?? '',
        playedAt: new Date(game.end_time * 1000),
        // Daily games look like "1/86400".
        speed: clock ? speedText(Number(clock[1]), Number(clock[2] ?? 0)) : 'Daily',
        youAre,
        opponent: them.username,
        opponentRating: them.rating,
        outcome: game[youAre].result === 'win' ? 'won' : them.result === 'win' ? 'lost' : 'drew',
      };
    })
    .sort((a, b) => b.playedAt.getTime() - a.playedAt.getTime());
}
