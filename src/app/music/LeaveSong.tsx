'use client';
import { useState } from 'react';
import type { Left, Track } from '@/lib/spotify';
import { leaveSong, searchSongs } from '@/lib/useSpotify';
import Cover from './Cover';

const replies: Record<Left, string> = {
  added: 'It’s in the pond, marked “Yours”. Thank you!',
  already: 'Someone beat you to it: that song is already in the pond.',
  full: 'Too many songs at once. Try again in a little while.',
  failed: 'That didn’t work. Try again, or pick another song.',
};

const button =
  'shrink-0 cursor-pointer rounded-[4px] border border-[#555] px-3 py-1.5 text-md text-heading hover:border-muted disabled:cursor-default disabled:opacity-50';

/** Search for a song, pick one, and it joins the pond. */
export default function LeaveSong({ onAdded }: { onAdded: (song: Track) => void }) {
  const [found, setFound] = useState<Track[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get('song')).trim();
    if (!query) return;
    setBusy(true);
    setMessage('');
    try {
      const songs = await searchSongs(query);
      setFound(songs);
      if (songs.length === 0) setMessage('Nothing found. Songs marked explicit are left out.');
    } catch {
      setFound([]);
      setMessage('Search isn’t working right now. Try again in a minute.');
    }
    setBusy(false);
  }

  async function leave(song: Track) {
    setBusy(true);
    const result = await leaveSong(song);
    setBusy(false);
    setMessage(replies[result]);
    if (result === 'added') {
      setFound([]);
      onAdded(song);
    }
  }

  return (
    <div className="mt-8">
      <form onSubmit={search}>
        <label htmlFor="song" className="mb-2 block text-heading">
          Leave me a song
        </label>
        <div className="flex gap-3">
          <input
            id="song"
            name="song"
            type="search"
            maxLength={100}
            autoComplete="off"
            placeholder="A song you love"
            className="min-w-0 flex-1 rounded-[4px] border border-[#555] bg-code px-3 py-1.5 text-heading placeholder:text-muted"
          />
          <button type="submit" disabled={busy} className={button}>
            Search
          </button>
        </div>
      </form>

      {found.length > 0 && (
        <ul className="mt-3">
          {found.map((song) => (
            <li key={song.url + song.title} className="flex items-center gap-4 border-b border-line py-2.5">
              <Cover src={song.image} className="w-11" />
              <span className="min-w-0 flex-1 leading-snug">
                <a href={song.url} className="block text-heading no-underline hover:underline">
                  {song.title}
                </a>
                <span className="block text-md text-muted">{song.by}</span>
              </span>
              <button type="button" disabled={busy} onClick={() => leave(song)} className={button} aria-label={`Leave ${song.title}`}>
                Leave this
              </button>
            </li>
          ))}
        </ul>
      )}

      <p role="status" className="mt-3 text-md empty:hidden">
        {message}
      </p>
    </div>
  );
}
