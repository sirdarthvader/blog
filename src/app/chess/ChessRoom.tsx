'use client';
// The front page, or the game that's open. The open game lives in the address, after the "#",
// so the back button, reloading and sharing all work.
import { useMemo, useState, useSyncExternalStore } from 'react';
import { gameHash, isGameHash, readGameHash } from '@/lib/chess/review/share';
import GameFinder from './GameFinder';
import GameReview, { type OpenGame } from './GameReview';

const watchHash = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

/** What the link can't hold, such as who played, kept until the tab is closed. */
const keep = (hash: string, game: OpenGame) => {
  try {
    sessionStorage.setItem(`chess:${hash}`, JSON.stringify(game));
  } catch {
    // The moves are still in the link.
  }
};

function gameFrom(hash: string): OpenGame | 'broken' | null {
  if (!isGameHash(hash)) return null;
  try {
    const kept = sessionStorage.getItem(`chess:${hash}`);
    if (kept) return JSON.parse(kept);
  } catch {
    // Read it from the link instead.
  }
  try {
    const { parsed, youAre } = readGameHash(hash);
    const side = youAre === 'white' ? 'White' : 'Black';
    return { id: `link:${hash}`, title: 'A shared game', detail: `“You” is whoever played ${side}.`, youAre, parsed };
  } catch {
    return 'broken';
  }
}

export default function ChessRoom({ header, children }: { header: React.ReactNode; children: React.ReactNode }) {
  const hash = useSyncExternalStore(watchHash, () => location.hash, () => '');
  const game = useMemo(() => gameFrom(hash), [hash]);
  const [scroll, setScroll] = useState(0);
  const isOpen = game !== null && game !== 'broken';

  const open = (next: OpenGame) => {
    const nextHash = gameHash(next.parsed, next.youAre);
    keep(nextHash, next);
    setScroll(window.scrollY);
    location.hash = nextHash;
    window.scrollTo(0, 0);
  };

  return (
    <>
      {isOpen && (
        <>
          <a
            href="#games"
            className="mb-6 inline-flex font-mono text-sm text-muted no-underline hover:text-heading"
            onClick={() => requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, scroll)))}
          >
            ← All games
          </a>
          <h1 className="sr-only">Going over a game</h1>
          <GameReview key={hash} game={game} />
        </>
      )}
      {/* Hidden and not removed, so your list of games is still there when you come back. */}
      <div hidden={isOpen}>
        {header}
        {game === 'broken' && (
          <p className="mb-6 text-[#ee8a62]">That link doesn’t hold a whole game. Ask for it again, or find the game below.</p>
        )}
        <GameFinder onOpen={open} isHidden={isOpen} />
        {children}
      </div>
    </>
  );
}
