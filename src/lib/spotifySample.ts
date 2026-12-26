// Made-up music for `pnpm dev`. The live site never loads this file.
import type { Now, Pond, Top, Track } from './spotify';

// The example song from Spotify's documentation, so clicking a fish plays something.
const url = 'https://open.spotify.com/track/11dFghVXANMlKmJXsNCbNl';

/** A plain square cover: two colors and a circle. */
function cover(back: string, front: string, radius: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${back}"/><circle cx="50" cy="${100 - radius}" r="${radius}" fill="${front}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const tracks: Track[] = [
  { title: 'Paper Lanterns', by: 'The Sample Band', album: 'Placeholder Nights', url, image: cover('#26374a', '#e7b84d', 34) },
  { title: 'Semicolon Season', by: 'Lorem & the Ipsums', url, image: cover('#4a2632', '#ef6a3f', 46) },
  { title: 'A Fairly Long Song Title to See How the Line Wraps', by: 'Example Quartet, Guest Vocalist', url, image: cover('#24402f', '#d8c9a8', 25) },
  { title: 'Monsoon Cache', by: 'The Sample Band', url, image: cover('#26374a', '#69b36d', 40) },
  { title: 'नमूना गीत', by: 'Demo Mandali', url, image: cover('#3b2a4d', '#e84f78', 30) },
  { title: 'Null Island', by: 'Test Pattern', url, image: cover('#1f3d42', '#6b83c4', 48) },
];

const now: Now = { playing: true, track: tracks[0] };

const top: Top = {
  tracks,
  artists: [
    { name: 'The Sample Band', url, image: cover('#d8b34a', '#26374a', 36) },
    { name: 'Lorem & the Ipsums', url, image: cover('#ef6a3f', '#4a2632', 28) },
    { name: 'Example Quartet', url, image: cover('#69b36d', '#24402f', 44) },
    { name: 'Demo Mandali', url, image: cover('#cc5b8d', '#3b2a4d', 32) },
    { name: 'Test Pattern', url, image: cover('#6b83c4', '#1f3d42', 40) },
    { name: 'Nobody in Particular', url, image: cover('#d8c9a8', '#4a4a4a', 24) },
  ],
  playlists: [
    { name: 'Deep work', url, image: cover('#1d2b3a', '#d8c9a8', 42), why: 'A made-up reason: no lyrics, so I can read code and listen at once.' },
    { name: 'Songs from home', url, image: cover('#5a2530', '#e7b84d', 30), why: 'Another made-up reason: what my mother had on the radio.' },
  ],
};

// Enough fish to see a busy pond.
const visitors = ['Aarohi', 'Blue Kettle', 'Chai Division', 'Late Train', 'Mango Theory', 'Quiet Compiler', 'Rooftop Radio'];
const things = ['Lamp', 'River', 'Umbrella', 'Balcony', 'Comet', 'Postcard', 'Bicycle', 'Tamarind', 'Window', 'Kite', 'Harbour', 'Clock'];
const pond: Pond = {
  url: 'https://open.spotify.com/',
  tracks: things.map((thing, i) => ({ title: `${thing} Song`, by: visitors[i % visitors.length], url, image: tracks[i % tracks.length].image })),
};

export const sample = { now, top, pond };

/** Five made-up songs named after whatever was typed. */
export const searchSample = (query: string): Track[] =>
  tracks.slice(0, 5).map((track, i) => ({ ...track, title: `${query} ${['', '(Live)', 'Again', 'at Midnight', '(Demo)'][i]}`.trim() }));
