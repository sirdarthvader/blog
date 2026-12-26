// Adds a visitor's song to the song pond's playlist on Spotify.
import type { Left } from '../../src/lib/spotify.ts';
import { HOUR, pondId, pondItems, spotify, SpotifyError, toTrack, type ApiTrack } from '../spotify-api.ts';

export const config = {
  path: '/api/spotify/leave',
  method: 'POST',
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};

// Songs from all visitors together, so nobody can flood the playlist.
const PER_HOUR = 20;

export default async function handler(request: Request): Promise<Response> {
  const reply = (result: Left, status = 200) => Response.json({ result }, { status });

  const playlist = pondId();
  const id = (await request.json().catch(() => null))?.id;
  if (!playlist || typeof id !== 'string' || !/^[A-Za-z0-9]{22}$/.test(id)) return reply('failed', 400);

  try {
    const [song, items] = await Promise.all([spotify<ApiTrack>(`/tracks/${id}`), pondItems(playlist, 100)]);
    const url = song && toTrack(song)?.url;
    if (!url || song.explicit) return reply('failed', 400);
    if (items.some(({ item }) => item?.external_urls?.spotify === url)) return reply('already');

    const anHourAgo = Date.now() - HOUR * 1000;
    const recent = items.filter(({ added_at }) => added_at && Date.parse(added_at) > anHourAgo);
    if (recent.length >= PER_HOUR) return reply('full', 429);

    await spotify(`/playlists/${playlist}/items`, { uris: [`spotify:track:${id}`], position: 0 });
    return reply('added');
  } catch (error) {
    console.error('Spotify leave:', error instanceof Error ? error.message : error);
    return reply('failed', error instanceof SpotifyError && error.retryAfter ? 503 : 502);
  }
}
