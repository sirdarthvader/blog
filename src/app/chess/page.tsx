import HomeBackLink from '@/components/HomeBackLink';
import PageHeader from '@/components/PageHeader';
import Shell from '@/components/Shell';
import { OPENINGS, type Opening } from '@/lib/chess/openings';
import { parsePgn } from '@/lib/chess/review/pgn';
import { pageMetadata, type PageMeta } from '@/lib/site';
import Board from './Board';
import ChessRoom from './ChessRoom';

const page: PageMeta = {
  title: 'Chess',
  path: '/chess/',
  description:
    'Go back over a chess game you played and see where it turned, or learn one of twenty openings move by move. Free, with nothing to sign up for.',
};

export const metadata = pageMetadata(page);

const GROUPS = [
  { name: 'White', side: 'white', against: undefined },
  { name: 'Black, against 1.e4', side: 'black', against: 'e4' },
  { name: 'Black, against 1.d4', side: 'black', against: 'd4' },
] as const;

const groupOf = (opening: Opening) =>
  GROUPS.find(({ side, against }) => side === opening.side && against === opening.against)!.name;
const link = ({ id }: Opening) => `/chess/openings/${id}/`;
const lastPosition = ({ moves }: Opening) => parsePgn(moves.map(([san]) => san).join(' ')).plies.at(-1)!.fenAfter;

const easiest = OPENINGS.filter((opening) => opening.goodFirstChoice);
const rest = OPENINGS.filter((opening) => !opening.goodFirstChoice);

export default function ChessPage() {
  return (
    <Shell page={page} wide>
      <ChessRoom
        header={
          <>
            <HomeBackLink />
            <PageHeader title="Chess">Go back over a game you played and see where it turned.</PageHeader>
          </>
        }
      >
        <section className="mt-18" aria-labelledby="openings-heading">
          <h2 id="openings-heading" className="text-xl font-medium text-heading">
            Learn an opening
          </h2>
          <p className="mt-1 mb-6 text-md text-muted">
            You only need three to start: one as White, one against 1.e4 and one against 1.d4. These are the easiest.
          </p>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-8 min-[821px]:grid-cols-4 min-[821px]:gap-x-7">
            {easiest.map((opening) => (
              <li key={opening.id}>
                <a href={link(opening)} className="group block leading-[1.45] no-underline">
                  <Board
                    label={`The board after the ${opening.name}`}
                    fen={lastPosition(opening)}
                    orientation={opening.side}
                  />
                  <span className="mt-3 block text-lg font-semibold text-heading decoration-muted decoration-1 underline-offset-4 group-hover:underline">
                    {opening.name}
                  </span>
                  <span className="block text-md text-muted">{groupOf(opening)}</span>
                  <span className="mt-1 block text-md max-[560px]:hidden">{opening.summary}</span>
                </a>
              </li>
            ))}
          </ul>

          <h3 className="mt-10 mb-3 text-lg font-semibold text-heading">Sixteen more</h3>
          <dl>
            {GROUPS.map(({ name }) => (
              <div key={name} className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line py-2.5">
                <dt className="w-44 text-muted">{name}</dt>
                <dd className="flex flex-[1_1_18rem] flex-wrap gap-x-5 gap-y-1.5">
                  {rest
                    .filter((opening) => groupOf(opening) === name)
                    .map((opening) => (
                      <a key={opening.id} href={link(opening)}>
                        {opening.name}
                      </a>
                    ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </ChessRoom>

      <footer className="mt-14 text-sm text-muted">
        Moves are checked by{' '}
        <a href="https://stockfishchess.org/">Stockfish</a>, a free chess engine (
        <a href="/chess/engine/README.txt">licence and source</a>). Piece drawings by{' '}
        <a href="https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces">Cburnett</a>,{' '}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.
      </footer>
    </Shell>
  );
}
