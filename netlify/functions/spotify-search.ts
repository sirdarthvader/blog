// Finds songs for visitors to drop in the song pond.
import { answer, HOUR, pondId, spotify, toTrack, type ApiTrack } from '../spotify-api.ts';

export const config = {
  path: '/api/spotify/search',
  method: 'GET',
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};

export default async function handler(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams.get('q')?.trim().slice(0, 100);
  if (!query || !pondId()) return Response.json([], { status: 400 });

  try {
    const found = await spotify<{ tracks: { items: ApiTrack[] } }>(
      `/search?${new URLSearchParams({ q: query, type: 'track', limit: '8' })}`,
    );
    // Songs marked explicit can't be left (see spotify-leave.ts), so they aren't offered.
    const songs = (found?.tracks.items ?? [])
      .filter((song) => !song.explicit)
      .flatMap((song) => toTrack(song) ?? [])
      .slice(0, 5);
    const response = answer(songs, HOUR);
    response.headers.set('Netlify-Vary', 'query=q');
    return response;
  } catch (error) {
    console.error('Spotify search:', error instanceof Error ? error.message : error);
    return Response.json([], { status: 502 });
  }
}
