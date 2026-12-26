// What /api/spotify/* (netlify/functions) sends to the browser.
export type Track = { title: string; by: string; album?: string; url: string; image?: string };
export type Artist = { name: string; url: string; image?: string };
export type Playlist = { name: string; url: string; image?: string; why: string };

/** The song or podcast that's on, or the last song played. */
export type Now = { playing: boolean; track: Track };
export type Top = { tracks: Track[]; artists: Artist[]; playlists: Playlist[] };

/** Songs visitors left, newest first, and the playlist that holds them. */
export type Pond = { url: string; tracks: Track[] };
/** What happened to a song a visitor left. `full` means too many arrived at once. */
export type Left = 'added' | 'already' | 'full' | 'failed';

/** The ID at the end of a Spotify link. */
export const spotifyId = (url: string) => url.split('/').pop() ?? '';
