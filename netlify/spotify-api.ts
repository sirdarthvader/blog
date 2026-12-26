// Talks to Spotify for the functions in netlify/functions. The keys stay on the server.
import type { Track } from '../src/lib/spotify.ts';

export const MINUTE = 60;
export const HOUR = 60 * MINUTE;

/** Netlify's CDN keeps the answer, so many visitors cost one request to Spotify. */
export function answer(body: unknown, seconds: number) {
  return Response.json(body, {
    headers: {
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control': `public, durable, max-age=${seconds}, stale-while-revalidate=${seconds}`,
    },
  });
}

/** The playlist visitors leave songs in, newest first. Unset means no song pond. */
export const pondId = () => process.env.SPOTIFY_POND_PLAYLIST_ID;

export type PondItem = { added_at: string | null; item: ApiTrack | null };

export async function pondItems(id: string, limit: number) {
  const list = await spotify<{ items: PondItem[] }>(`/playlists/${id}/items?limit=${limit}`);
  return list?.items ?? [];
}

export type ApiImage = { url: string; width: number | null };
export type ApiArtist = { name: string; external_urls: { spotify: string }; images?: ApiImage[] };
// A song has artists and an album; a podcast episode has a show and its own images.
export type ApiTrack = {
  name: string;
  explicit?: boolean;
  external_urls?: { spotify?: string };
  artists?: { name: string }[];
  album?: { name: string; images: ApiImage[] };
  show?: { name: string };
  images?: ApiImage[];
};

/** Files a listener added themselves have no Spotify link, so they're skipped. */
export function toTrack(item: ApiTrack): Track | undefined {
  const url = item.external_urls?.spotify;
  if (!url) return undefined;
  return {
    title: item.name,
    by: item.artists?.map((artist) => artist.name).join(', ') ?? item.show?.name ?? '',
    album: item.album?.name,
    url,
    image: pick(item.album?.images ?? item.images, 300),
  };
}

/** The smallest image at least `width` wide. Spotify lists them widest first. */
export function pick(images: ApiImage[] | null | undefined, width: number) {
  return (images?.filter((image) => (image.width ?? 640) >= width).at(-1) ?? images?.[0])?.url;
}

export class SpotifyError extends Error {
  retryAfter: number;
  constructor(message: string, retryAfter = 0) {
    super(message);
    this.retryAfter = retryAfter;
  }
}

/** Calls the Web API, with POST if there's a `body`. `null` means Spotify had nothing to say (204), such as when nothing is playing. */
export async function spotify<T>(path: string, body?: object, retry = true): Promise<T | null> {
  const response = await fetch(`https://api.spotify.com/v1${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  });
  if (response.status === 204) return null;
  if (response.status === 401 && retry) {
    token = undefined;
    return spotify(path, body, false);
  }
  if (!response.ok) {
    throw new SpotifyError(`${response.status} from ${path.split('?')[0]}`, Number(response.headers.get('Retry-After')) || 0);
  }
  return response.json();
}

// Kept while this copy of the function stays warm. Access tokens last an hour.
let token: { request: Promise<string>; expires: number } | undefined;

function accessToken() {
  if (!token || Date.now() > token.expires) {
    const request = refresh();
    token = { request, expires: Date.now() + 50 * MINUTE * 1000 };
    request.catch(() => (token = undefined));
  }
  return token.request;
}

async function refresh(): Promise<string> {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: refreshToken } = process.env;
  if (!id || !secret || !refreshToken) throw new Error('the SPOTIFY_* environment variables are not set');

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: `Basic ${btoa(`${id}:${secret}`)}` },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refreshToken }),
    signal: AbortSignal.timeout(5000),
  });
  const body = await response.json().catch(() => ({}));
  if (body.error === 'invalid_grant') {
    throw new Error('the login has expired. Run `pnpm spotify:login` and update SPOTIFY_REFRESH_TOKEN in Netlify');
  }
  if (!response.ok) {
    throw new SpotifyError(`login failed with ${response.status}`, Number(response.headers.get('Retry-After')) || 0);
  }
  return body.access_token;
}
