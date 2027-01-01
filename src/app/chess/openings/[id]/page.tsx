import { notFound } from 'next/navigation';
import BackLink from '@/components/BackLink';
import Shell from '@/components/Shell';
import { OPENINGS } from '@/lib/chess/openings';
import { parsePgn } from '@/lib/chess/review/pgn';
import { pageMetadata, type PageMeta } from '@/lib/site';
import OpeningTrainer from './OpeningTrainer';

type Params = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return OPENINGS.map(({ id }) => ({ id }));
}

function pageFor(id: string) {
  const opening = OPENINGS.find((o) => o.id === id);
  if (!opening) notFound();
  const page: PageMeta = {
    title: opening.name,
    seoTitle: `${opening.name}, move by move`,
    description: opening.summary,
    path: `/chess/openings/${id}/`,
  };
  return { opening, page };
}

export async function generateMetadata({ params }: Params) {
  return pageMetadata(pageFor((await params).id).page);
}

export default async function OpeningPage({ params }: Params) {
  const { opening, page } = pageFor((await params).id);
  // Worked out here, so the browser gets positions and not the whole book of openings.
  const { plies } = parsePgn(opening.moves.map(([san]) => san).join(' '));
  const moves = plies.map(({ san, uci, fenAfter }, i) => ({ san, uci, fen: fenAfter, idea: opening.moves[i][1] }));

  return (
    <Shell page={page} wide>
      <BackLink href="/chess/">← Chess</BackLink>
      <OpeningTrainer name={opening.name} summary={opening.summary} side={opening.side} moves={moves}>
        <h2 className="mt-8 mb-1.5 text-lg font-semibold text-heading">What to do next</h2>
        <ul className="list-disc space-y-1 pl-5">
          {opening.plan.map((idea) => (
            <li key={idea}>{idea}</li>
          ))}
        </ul>
        <h2 className="mt-6 mb-1.5 text-lg font-semibold text-heading">Watch out</h2>
        <p>{opening.watchOut}</p>
      </OpeningTrainer>
    </Shell>
  );
}
