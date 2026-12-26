// Reads Ashish's Spotify account for the homepage line and the music page.
// When Spotify fails it answers `null` and the site hides the section.
//
// Spotify's rules: nothing is stored beyond the short caching below, covers are shown
// uncropped, and everything links back to Spotify.
import { playlists } from '../../src/app/music/playlists.ts';
import type { Artist, Now, Playlist, Pond, Top } from '../../src/lib/spotify.ts';
import { answer, HOUR, MINUTE, pick, pondId, pondItems, spotify, SpotifyError, toTrack } from '../spotify-api.ts';
import type { ApiArtist, ApiImage, ApiTrack } from '../spotify-api.ts';

export const config = { path: ['/api/spotify/now', '/api/spotify/top', '/api/spotify/pond'], method: 'GET' };

export default async function handler(request: Request): Promise<Response> {
  const path = new URL(request.url).pathname;
  try {
    if (path.includes('/now')) return answer(await getNow(), MINUTE);
    if (path.includes('/pond')) return answer(await getPond(), MINUTE);
    return answer(await getTop(), HOUR);
  } catch (error) {
    console.error('Spotify:', error instanceof Error ? error.message : error);
    // Failures are cached too, so a broken login or a used-up quota isn't retried on every visit.
    const wait = error instanceof SpotifyError ? error.retryAfter : 0;
    return answer(null, Math.min(Math.max(wait, MINUTE), HOUR));
  }
}

async function getNow(): Promise<Now | null> {
  const current = await spotify<{ is_playing: boolean; item: ApiTrack | null }>(
    '/me/player/currently-playing?additional_types=track,episode',
  );
  const playing = current?.is_playing && current.item && toTrack(current.item);
  if (playing) return { playing: true, track: playing };

  const recent = await spotify<{ items: { track: ApiTrack }[] }>('/me/player/recently-played?limit=1');
  const last = recent?.items[0] && toTrack(recent.items[0].track);
  return last ? { playing: false, track: last } : null;
}

async function getTop(): Promise<Top> {
  // short_term is about the last four weeks.
  const [tracks, artists, lists] = await Promise.all([
    spotify<{ items: ApiTrack[] }>('/me/top/tracks?time_range=short_term&limit=10'),
    spotify<{ items: ApiArtist[] }>('/me/top/artists?time_range=short_term&limit=6'),
    // One deleted or private playlist shouldn't take the page down.
    Promise.allSettled(playlists.map(getPlaylist)),
  ]);
  return {
    tracks: (tracks?.items ?? []).flatMap((track) => toTrack(track) ?? []),
    artists: (artists?.items ?? []).map(
      (artist): Artist => ({ name: artist.name, url: artist.external_urls.spotify, image: pick(artist.images, 300) }),
    ),
    playlists: lists.flatMap((list) => (list.status === 'fulfilled' ? list.value : [])),
  };
}

async function getPond(): Promise<Pond | null> {
  const id = pondId();
  if (!id) return null;
  const items = await pondItems(id, 24);
  return {
    url: `https://open.spotify.com/playlist/${id}`,
    tracks: items.flatMap(({ item }) => (item && toTrack(item)) || []),
  };
}

async function getPlaylist({ url, why }: { url: string; why: string }): Promise<Playlist[]> {
  const id = /playlist[/:](\w+)/.exec(url)?.[1];
  if (!id) throw new Error(`Not a playlist link: ${url}`);
  const list = await spotify<{ name: string; images: ApiImage[] | null }>(`/playlists/${id}?fields=name,images`);
  if (!list) return [];
  return [{ name: list.name, url: `https://open.spotify.com/playlist/${id}`, image: pick(list.images, 300), why }];
}
