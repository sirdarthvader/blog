'use client';
import { SpotifyIcon } from '@/components/SpotifyLogo';
import { useSpotify } from '@/lib/useSpotify';

/** "Listening to Song by Artist". One line is kept free for it, so the page barely moves when it arrives. */
export default function ListeningTo() {
  const now = useSpotify('now', 60);

  return (
    <p className="flex min-h-[1.75em] items-start gap-2.5 leading-[1.75]">
      {now && (
        <>
          <SpotifyIcon className="mt-[0.25em] shrink-0" />
          <span>
            {now.playing ? 'Listening to' : 'Last played'} <a href={now.track.url}>{now.track.title}</a> by {now.track.by}
          </span>
        </>
      )}
    </p>
  );
}
