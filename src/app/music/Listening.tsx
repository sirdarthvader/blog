'use client';
import { SpotifyLogo } from '@/components/SpotifyLogo';
import type { Now, Playlist } from '@/lib/spotify';
import { useSpotify } from '@/lib/useSpotify';
import Cover from './Cover';
import SongPond from './SongPond';

export default function Listening() {
  const now = useSpotify('now', 60);
  const top = useSpotify('top');
  const pond = useSpotify('pond');

  if (now === undefined || top === undefined || pond === undefined) return null;
  if (!now && !top && !pond) return <p>Spotify isn&apos;t answering right now. Try again in a few minutes.</p>;

  return (
    <>
      {now && <NowPlaying now={now} />}

      {pond && (
        <Section title="The song pond">
          <SongPond pond={pond} />
        </Section>
      )}

      {top && top.tracks.length > 0 && (
        <Section title="Top songs this month">
          <ol>
            {top.tracks.map((track, index) => (
              <li key={track.url + index} className="border-b border-line">
                <a href={track.url} className="group flex items-center gap-4 py-3 no-underline">
                  <span className="w-5 shrink-0 text-right text-muted tabular-nums">{index + 1}</span>
                  <Cover src={track.image} className="w-12" />
                  <span className="min-w-0 leading-snug">
                    <span className="block text-heading group-hover:underline">{track.title}</span>
                    <span className="block text-md text-muted">{track.by}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {top && top.artists.length > 0 && (
        <Section title="Top artists this month">
          <ul className="grid grid-cols-2 gap-x-5 gap-y-6 min-[480px]:grid-cols-3">
            {top.artists.map((artist) => (
              <li key={artist.url + artist.name}>
                <a href={artist.url} className="group no-underline">
                  <Cover src={artist.image} className="w-full" />
                  <span className="mt-2 block leading-snug text-heading group-hover:underline">{artist.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {top && top.playlists.length > 0 && (
        <Section title="Playlists">
          <ul className="flex flex-col gap-6">
            {top.playlists.map((playlist) => (
              <PlaylistRow key={playlist.url + playlist.name} playlist={playlist} />
            ))}
          </ul>
        </Section>
      )}

      <footer className="mt-14 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
        <a href="https://open.spotify.com/" className="shrink-0">
          <SpotifyLogo />
        </a>
        Songs, covers and playlists come from Spotify.
      </footer>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="mb-4 text-xl font-medium text-heading">{title}</h2>
      {children}
    </section>
  );
}

function NowPlaying({ now: { playing, track } }: { now: Now }) {
  return (
    <section
      aria-label={playing ? 'Playing now' : 'Last played'}
      className="flex flex-col gap-5 min-[480px]:flex-row min-[480px]:items-end min-[480px]:gap-6"
    >
      <a href={track.url} className="w-44 shrink-0" tabIndex={-1} aria-hidden="true">
        <Cover src={track.image} className="w-44" />
      </a>
      <div className="min-w-0">
        <p className="text-md text-muted">{playing ? 'Playing now' : 'Last played'}</p>
        <a href={track.url} className="text-2xl leading-tight font-medium text-heading no-underline hover:underline">
          {track.title}
        </a>
        <p className="mt-1">{track.by}</p>
        {track.album && <p className="text-md text-muted">{track.album}</p>}
      </div>
    </section>
  );
}

function PlaylistRow({ playlist }: { playlist: Playlist }) {
  return (
    <li className="flex items-start gap-5">
      <a href={playlist.url} className="shrink-0" tabIndex={-1} aria-hidden="true">
        <Cover src={playlist.image} className="w-24" />
      </a>
      <div>
        <a href={playlist.url} className="text-heading">
          {playlist.name}
        </a>
        <p className="mt-1 leading-relaxed">{playlist.why}</p>
      </div>
    </li>
  );
}
