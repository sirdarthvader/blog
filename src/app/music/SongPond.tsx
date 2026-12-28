'use client';
import { useEffect, useMemo, useState } from 'react';
import SoundSwitch from '@/components/SoundSwitch';
import Water from '@/components/Water';
import { dorsalFin, finHatch, fishBody, fishScales, fishTail, tailHatch, ventralFin } from '@/lib/mithilaFish';
import type { Pond, Track } from '@/lib/spotify';
import { plop } from '@/lib/useSound';
import LeaveSong from './LeaveSong';
import s from './SongPond.module.css';
import { usePlayer } from './usePlayer';

// The colors of the painting on the homepage.
const colors = ['#ef6a3f', '#e84f78', '#f0bf3f', '#69b36d', '#8197d6', '#cc5b8d'];
const patterns = ['scales', 'stripes', 'dots'] as const;

/** Every song a visitor leaves is a fish. Its color, pattern, size and speed come from its name, so it always looks the same. */
export default function SongPond({ pond }: { pond: Pond }) {
  const [added, setAdded] = useState<Track[]>([]);
  // The fish marked "Yours". Only this visit knows about them.
  const [mine, setMine] = useState<Track[]>([]);
  const [pointed, setPointed] = useState<Track>();
  const [still, setStill] = useState(false);
  const player = usePlayer();
  const songs = [...added, ...pond.tracks];
  const shown = pointed ?? player.song;

  // Browsers can bring a page back as it was with the Back button, so clear the marks on the way out.
  useEffect(() => {
    const forget = () => setMine([]);
    window.addEventListener('pagehide', forget);
    return () => window.removeEventListener('pagehide', forget);
  }, []);

  function addSong(song: Track) {
    setAdded((songs) => [song, ...songs]);
    setMine((songs) => [song, ...songs]);
  }

  return (
    <>
      <p className="mb-5 leading-relaxed">
        Every fish is a song someone left for me. Click one to hear it, or leave your own.
      </p>

      <div className={`${s.pond} ${still ? s.still : ''}`}>
        <Band />
        <div className={s.water}>
          <svg className={s.waves} aria-hidden="true">
            <defs>
              <pattern id="pond-waves" width="80" height="64" patternUnits="userSpaceOnUse">
                <path d="M0 20q10 -9 20 0t20 0M40 52q10 -9 20 0t20 0" />
              </pattern>
              <clipPath id="pond-fish-body">
                <path d={fishBody} />
              </clipPath>
            </defs>
            <rect width="100%" height="100%" fill="url(#pond-waves)" />
          </svg>
          <Water label="Poke the pond" className="inset-0" />
          {songs.map((song, i) => (
            <Fish
              // Counting from the oldest keeps every fish in its lane when a new one joins.
              key={songs.length - i}
              lane={songs.length - i}
              song={song}
              isNew={i < added.length}
              isMine={mine.includes(song)}
              isPlaying={song === player.song}
              onPoint={setPointed}
              onPick={player.play}
            />
          ))}
        </div>
        <Band flipped />
      </div>

      <div className="mt-3 flex min-h-[1.5em] items-baseline justify-between gap-4 text-md text-muted">
        <span>
          {shown ? (
            <>
              <span className="text-heading">{shown.title}</span> by {shown.by}
            </>
          ) : songs.length === 0 ? (
            'No fish yet. Yours could be the first.'
          ) : (
            `${songs.length} ${songs.length === 1 ? 'song' : 'songs'} in the pond`
          )}
        </span>
        <span className="flex shrink-0 flex-wrap justify-end gap-x-4">
          <SoundSwitch />
          {songs.length > 0 && (
            <button type="button" className={linkButton} onClick={() => setStill(!still)}>
              {still ? 'Let them swim' : 'Hold still'}
            </button>
          )}
        </span>
      </div>

      {player.song && (
        <div className="mt-4">
          <div key={player.attempt} ref={player.ref} className={player.failed ? 'hidden' : 'min-h-[152px]'} />
          {player.failed && (
            <p>
              Spotify&apos;s player didn&apos;t load. <a href={player.song.url}>Open {player.song.title} on Spotify</a>.
            </p>
          )}
        </div>
      )}

      <LeaveSong onAdded={addSong} />

      <p className="mt-6 text-sm text-muted">
        The pond is <a href={pond.url}>a playlist on Spotify</a>. Playing a fish loads Spotify&apos;s player, which sets
        its own cookies.
      </p>
    </>
  );
}

const linkButton = 'cursor-pointer underline decoration-[#555] underline-offset-[2.5px] hover:decoration-muted';

type FishProps = {
  song: Track;
  lane: number;
  isNew: boolean;
  isMine: boolean;
  isPlaying: boolean;
  onPoint: (song?: Track) => void;
  onPick: (song: Track) => void;
};

function Fish({ song, lane, isNew, isMine, isPlaying, onPoint, onPick }: FishProps) {
  const look = useMemo(() => {
    const seed = hash(`${song.title} ${song.by}`);
    const seconds = 34 + (seed % 27);
    const scale = 0.8 + ((seed >> 12) % 50) / 100;
    return {
      scale,
      pattern: patterns[(seed >> 5) % patterns.length],
      style: {
        color: colors[(seed >> 8) % colors.length],
        // Steps of the golden ratio spread any number of fish evenly.
        '--lane': (lane * 0.618) % 1,
        '--scale': scale,
        '--lap': `${seconds}s`,
        '--start': `${-((seed >> 4) % seconds)}s`,
      } as React.CSSProperties,
    };
  }, [song, lane]);

  return (
    <button
      type="button"
      className={`${s.fish} ${isNew ? s.new : ''} ${isMine ? s.mine : ''} ${isPlaying ? s.playing : ''}`}
      style={look.style}
      aria-label={`Play ${song.title} by ${song.by}${isMine ? ', the song you left' : ''}`}
      onClick={() => {
        // Squared, so that big and small fish sound clearly different.
        plop(look.scale ** 2);
        onPick(song);
      }}
      onPointerEnter={() => onPoint(song)}
      onPointerLeave={() => onPoint()}
      onFocus={() => onPoint(song)}
      onBlur={() => onPoint()}
    >
      {isMine && <span className={s.mark}>Yours</span>}
      <svg viewBox="80 214 122 116" aria-hidden="true">
        <g clipPath="url(#pond-fish-body)">
          <path className={s.fill} d={fishBody} />
          <Pattern name={look.pattern} />
        </g>
        {[dorsalFin, ventralFin, fishTail, fishBody].map((d) => (
          <g key={d}>
            <path className={s.line} d={d} />
            <path className={s.gap} d={d} />
          </g>
        ))}
        {[...finHatch, ...tailHatch].map((d) => (
          <path key={d} className={s.hatch} d={d} />
        ))}
        <path d="M176 250Q166 272 176 294" />
        <circle className={s.line} cx="186" cy="266" r="5.5" />
        <circle className={s.gap} cx="186" cy="266" r="5.5" />
        <circle className={s.dot} cx="187" cy="266" r="2.2" />
      </svg>
    </button>
  );
}

function Pattern({ name }: { name: (typeof patterns)[number] }) {
  if (name === 'scales') return fishScales.map((d) => <path key={d} className={s.hatch} d={d} />);
  if (name === 'stripes')
    return [118, 125, 132, 139, 146, 153, 160].map((x) => (
      <path key={x} className={s.hatch} d={`M${x} 236Q${x + 9} 272 ${x} 308`} />
    ));
  return Array.from({ length: 35 }, (_, i) => {
    const row = i % 5;
    return (
      <circle key={i} className={s.dot} cx={116 + Math.floor(i / 5) * 9 + (row % 2) * 4.5} cy={252 + row * 10} r="1.7" />
    );
  });
}

/** The painting's border of triangles, along the top and bottom of the pond. */
function Band({ flipped }: { flipped?: boolean }) {
  const id = flipped ? 'pond-band-bottom' : 'pond-band-top';
  return (
    <svg className={`${s.band} ${flipped ? s.flipped : ''}`} aria-hidden="true">
      <pattern id={id} width="17" height="18" patternUnits="userSpaceOnUse">
        <path d="M1.5 1.5H15.5L8.5 16Z" />
        <path className={s.hatch} d="M5.4 4.4H11.6L8.5 10.6Z" />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

function hash(text: string) {
  let value = 7;
  for (const letter of text) value = (value * 31 + letter.codePointAt(0)!) >>> 0;
  return value >>> 1;
}
