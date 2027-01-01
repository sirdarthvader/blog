// A player's latest games, from Chess.com or Lichess. Both answer the browser directly, with no account or key.
import { fetchChessComGames } from './chesscom';
import { fetchLichessGames } from './lichess';

export type Site = 'chesscom' | 'lichess';
export type Side = 'white' | 'black';

export const SITE_NAMES: Record<Site, string> = { chesscom: 'Chess.com', lichess: 'Lichess' };

export interface PlayedGame {
  /** Its address on the site it was played on. */
  id: string;
  pgn: string;
  playedAt: Date;
  /** "10 min", "3+2" or "Daily". */
  speed: string;
  youAre: Side;
  opponent: string;
  opponentRating?: number;
  outcome: 'won' | 'lost' | 'drew';
}

export const MAX_GAMES = 30;

const FETCHERS = { chesscom: fetchChessComGames, lichess: fetchLichessGames };

/** Newest first. Errors are written to be shown to the player. */
export async function fetchGames(site: Site, username: string, signal?: AbortSignal): Promise<PlayedGame[]> {
  const name = SITE_NAMES[site];
  const get = async (url: string, headers?: HeadersInit) => {
    const response = await fetch(url, { signal, headers }).catch((reason) => {
      if (signal?.aborted) throw reason;
      throw new Error(`Couldn't reach ${name}. Check your connection, or paste the game instead.`);
    });
    if (response.status === 404) throw new Error(`${name} has no player with that name.`);
    if (response.status === 429) throw new Error(`${name} is busy. Wait a minute, then try again.`);
    if (!response.ok) throw new Error(`${name} answered with an error (${response.status}). Try again in a minute.`);
    return response;
  };
  return FETCHERS[site](username.trim(), get);
}

export type Get = (url: string, headers?: HeadersInit) => Promise<Response>;

/** 600 seconds and no increment is "10 min"; 180 and 2 is "3+2". */
export function speedText(seconds: number, increment: number): string {
  const minutes = seconds / 60;
  const start = Number.isInteger(minutes) ? String(minutes) : minutes < 1 ? `${seconds}s` : minutes.toFixed(1);
  if (increment > 0) return `${start}+${increment}`;
  return minutes < 1 ? start : `${start} min`;
}
