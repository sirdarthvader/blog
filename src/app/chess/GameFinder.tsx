'use client';
// Three ways to bring a game in: your Chess.com games, your Lichess games, or pasted text.
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchGames, SITE_NAMES, type PlayedGame, type Side, type Site } from '@/lib/chess/review/games';
import { parsePgn } from '@/lib/chess/review/pgn';
import { loadPlayer, reviewedGames, savePlayer } from '@/lib/chess/review/storage';
import { MainButton, Tabs } from './controls';
import type { OpenGame } from './GameReview';

type Tab = Site | 'paste';

const TABS: { key: Tab; name: string }[] = [
  { key: 'chesscom', name: SITE_NAMES.chesscom },
  { key: 'lichess', name: SITE_NAMES.lichess },
  { key: 'paste', name: 'Paste a game' },
];

const OUTCOMES = {
  won: { label: 'Won', color: 'text-[#8fce93]' },
  lost: { label: 'Lost', color: 'text-[#ee8a62]' },
  drew: { label: 'Draw', color: 'text-muted' },
};

const field = 'w-full border-b border-[#767676] bg-transparent text-lg text-heading focus:border-accent focus:outline-none';

const message = (error: unknown) => (error instanceof Error ? error.message : 'Something went wrong. Try again.');

type Props = {
  onOpen: (game: OpenGame) => void;
  /** Changes when a review closes, since that may have finished one. */
  isHidden: boolean;
};

export default function GameFinder({ onOpen, isHidden }: Props) {
  const [tab, setTab] = useState<Tab>('chesscom');
  const [names, setNames] = useState<Partial<Record<Site, string>>>({});
  const [found, setFound] = useState<{ site: Site; games: PlayedGame[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reviewed, setReviewed] = useState<Set<string>>(new Set());
  const request = useRef<AbortController | null>(null);

  const find = useCallback(async (site: Site, known: Partial<Record<Site, string>>) => {
    request.current?.abort();
    const controller = (request.current = new AbortController());
    setFound(null);
    setError('');
    setLoading(true);
    try {
      const games = await fetchGames(site, known[site] ?? '', controller.signal);
      if (controller.signal.aborted) return;
      setFound({ site, games });
      savePlayer({ site, names: known });
    } catch (reason) {
      if (controller.signal.aborted) return;
      setError(message(reason));
    }
    setLoading(false);
  }, []);

  // Someone who has been here before finds their games waiting.
  useEffect(() => {
    const player = loadPlayer();
    if (player?.names[player.site]) {
      setTab(player.site);
      setNames(player.names);
      find(player.site, player.names);
    }
    return () => request.current?.abort();
  }, [find]);

  useEffect(() => {
    if (!isHidden) reviewedGames().then(setReviewed, () => {});
  }, [isHidden]);

  const pickTab = (next: Tab) => {
    if (next === tab) return;
    request.current?.abort();
    setTab(next);
    setLoading(false);
    setError('');
    if (next !== 'paste' && next !== found?.site && names[next]) find(next, names);
  };

  const open = (game: PlayedGame) => {
    try {
      const parsed = parsePgn(game.pgn);
      onOpen({
        id: game.id,
        title: `${OUTCOMES[game.outcome].label} against ${game.opponent}`,
        detail: detailText(game.youAre, parsed.headers),
        link: game.id,
        youAre: game.youAre,
        parsed,
      });
    } catch (reason) {
      setError(message(reason));
    }
  };

  return (
    <section aria-label="Find your games" className="max-w-[45rem]">
      <Tabs label="Where the game is" tabs={TABS} current={tab} onPick={pickTab} />

      {tab === 'paste' ? (
        <PasteGame names={names} onOpen={onOpen} />
      ) : (
        <>
          <form
            className="mt-2 flex flex-wrap items-end gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (names[tab]?.trim()) find(tab, names);
            }}
          >
            <label className="flex-[1_1_16rem] text-md text-muted">
              Your {SITE_NAMES[tab]} username
              <input
                className={`${field} min-h-11`}
                value={names[tab] ?? ''}
                onChange={(event) => setNames({ ...names, [tab]: event.target.value })}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
              />
            </label>
            <MainButton type="submit">Get my games</MainButton>
          </form>

          <div aria-live="polite">
            {error && <p className="mt-5 text-[#ee8a62]">{error}</p>}
            {loading && <p className="mt-5 text-muted">Getting your games…</p>}
            {found?.site === tab && found.games.length === 0 && (
              <p className="mt-5">
                No games to show yet. Games against Chess.com’s bots aren’t in the list, so paste those instead.
              </p>
            )}
          </div>
          {found?.site === tab && found.games.length > 0 && (
            <ul className="mt-6 border-t border-line">
              {found.games.map((game) => (
                <li key={game.id} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => open(game)}
                    className="grid min-h-12 w-full cursor-pointer grid-cols-[3rem_minmax(0,1fr)_auto] items-baseline gap-x-3 py-3 text-left leading-snug text-muted hover:bg-code focus-visible:outline-2 focus-visible:outline-accent min-[640px]:grid-cols-[3rem_minmax(0,1fr)_4rem_4.5rem_4rem_4.5rem]"
                  >
                    <strong className={`font-semibold ${OUTCOMES[game.outcome].color}`}>
                      {OUTCOMES[game.outcome].label}
                    </strong>
                    <span className="truncate">
                      <span className="text-heading">{game.opponent}</span>
                      {game.opponentRating && ` (${game.opponentRating})`}
                    </span>
                    <span className="max-[639px]:hidden">{game.youAre === 'white' ? 'White' : 'Black'}</span>
                    <span className="max-[639px]:hidden">{game.speed}</span>
                    <span>{game.playedAt.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</span>
                    <span className="text-md max-[639px]:hidden">{reviewed.has(game.id) && 'Looked at'}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <p className="mt-4 text-md text-muted">No sign-up. Your games are checked on your own device, not on a server.</p>
    </section>
  );
}

/** Bot games, and games from anywhere else, come in as text. */
function PasteGame({ names, onOpen }: { names: Partial<Record<Site, string>>; onOpen: Props['onOpen'] }) {
  const [text, setText] = useState('');
  const [side, setSide] = useState<Side>('white');
  const [error, setError] = useState('');

  const change = (value: string) => {
    setText(value);
    setError('');
    // Pick your side for you when the game has your name in it.
    const mine = Object.values(names).map((name) => name.trim().toLowerCase());
    for (const key of ['White', 'Black'] as const) {
      const player = value.match(new RegExp(`\\[${key}\\s+"([^"]*)"\\]`))?.[1].toLowerCase();
      if (player && mine.includes(player)) setSide(key === 'White' ? 'white' : 'black');
    }
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const parsed = parsePgn(text);
      const { White = 'White', Black = 'Black' } = parsed.headers;
      onOpen({
        id: `pgn:${side}:${parsed.startFen}:${parsed.plies.map((p) => p.uci).join('')}`,
        title: `${White} against ${Black}`,
        detail: detailText(side, parsed.headers),
        youAre: side,
        parsed,
      });
    } catch (reason) {
      setError(message(reason));
    }
  };

  return (
    <form className="mt-2" onSubmit={submit}>
      <label className="text-md text-muted">
        The game’s moves, as PGN text. On Chess.com, open the game, press Share, then copy the PGN.
        <textarea
          className={`${field} mt-2 block font-mono text-sm`}
          rows={6}
          value={text}
          spellCheck={false}
          onChange={(event) => change(event.target.value)}
        />
      </label>
      <p role="alert" className="mt-2 text-[#ee8a62] empty:hidden">
        {error}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Tabs
          label="The side you played"
          tabs={[
            { key: 'white', name: 'I was White' },
            { key: 'black', name: 'I was Black' },
          ]}
          current={side}
          onPick={setSide}
        />
        <MainButton type="submit" disabled={!text.trim()}>
          Go through it
        </MainButton>
      </div>
    </form>
  );
}

function detailText(side: Side, headers: Record<string, string>): string {
  // Lichess names the opening. Chess.com only links to it: ".../openings/Queens-Pawn-Opening-2...e6-3.e3".
  const linked = headers.ECOUrl?.split('/openings/')[1]?.replace(/-?\d*\..*$/, '').replace(/-/g, ' ');
  const opening = headers.Opening && headers.Opening !== '?' ? headers.Opening : linked;
  return `You played ${side === 'white' ? 'White' : 'Black'}.${opening ? ` ${opening}.` : ''}`;
}
