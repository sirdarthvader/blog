'use client';
// An opening played move by move, then from memory.
import { useCallback, useEffect, useState } from 'react';
import { START_FEN } from '@/lib/chess/rules/fen';
import Board from '../../Board';
import { BoardAndWords, MainButton, PlainButton, showBoard, Stepper } from '../../controls';

type Move = { san: string; uci: string; fen: string; idea: string };

type Props = {
  name: string;
  summary: string;
  side: 'white' | 'black';
  moves: Move[];
  /** The plan and the warning, hidden while practising. */
  children: React.ReactNode;
};

const STEP_MS = 2600;
const REPLY_MS = 700;

const squares = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4) });

export default function OpeningTrainer({ name, summary, side, moves, children }: Props) {
  /** How many moves are on the board. */
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [practising, setPractising] = useState(false);
  /** The last practice move was wrong, so the right one is showing. */
  const [missed, setMissed] = useState(false);

  const isOver = current === moves.length;
  const isYourTurn = (current % 2 === 0) === (side === 'white');
  const next = moves[current];
  const shown = moves[current - 1];

  useEffect(() => {
    if (isOver || (practising ? isYourTurn : !playing)) return;
    const timer = setTimeout(() => setCurrent(current + 1), practising || current === 0 ? REPLY_MS : STEP_MS);
    return () => clearTimeout(timer);
  }, [current, isOver, isYourTurn, playing, practising]);

  const goTo = (index: number) => {
    setPlaying(false);
    setCurrent(index);
  };
  const start = (practice: boolean) => {
    showBoard();
    setPractising(practice);
    setPlaying(!practice);
    setMissed(false);
    setCurrent(0);
  };
  const tryMove = useCallback(
    (uci: string) => {
      const isRight = uci === next?.uci;
      setMissed(!isRight);
      if (isRight) setCurrent((c) => c + 1);
    },
    [next],
  );

  const showsArrow = next && (practising ? missed : true);

  return (
    <BoardAndWords
      board={
        <>
          <Board
            label={`${name}. ${shown ? `The last move was ${shown.san}.` : 'The starting position.'}`}
            fen={shown?.fen ?? START_FEN}
            orientation={side}
            lastMove={shown && squares(shown.uci)}
            arrows={showsArrow ? [{ ...squares(next.uci), tone: isYourTurn ? 'good' : 'hint' }] : []}
            onMove={practising && isYourTurn && !isOver ? tryMove : undefined}
          />
          {!practising && (
            <>
              <Stepper current={current} total={moves.length} onStep={goTo}>
                <PlainButton className="min-w-36" onClick={() => (isOver ? start(false) : setPlaying(!playing))}>
                  {isOver ? 'Play it again' : playing ? 'Pause' : 'Play'}
                </PlainButton>
              </Stepper>
              {/* On a phone the list is further down than the board, so say the move here too. */}
              <p className="mt-4 min-h-[4.5rem] leading-normal min-[821px]:hidden">
                {shown ? (
                  <>
                    <strong className="font-semibold text-heading">{shown.san}</strong> {shown.idea}
                  </>
                ) : (
                  'Press play, or step through the moves yourself.'
                )}
              </p>
            </>
          )}
        </>
      }
    >
      <h1 className="text-[1.65rem] leading-tight font-medium text-heading">{name}</h1>
      <p className="mt-2 mb-5 text-muted">{summary}</p>

      {practising ? (
        <>
          <p aria-live="polite" className="text-lg text-heading">
            {isOver
              ? 'That’s the whole opening. Try it in your next game.'
              : missed
                ? `Not this time. The arrow shows ${next.san}. ${next.idea}`
                : isYourTurn
                  ? 'Your move. Play it on the board.'
                  : 'They’re moving…'}
          </p>
          {shown && !missed && (
            <p className="mt-3">
              <strong className="font-semibold text-heading">{shown.san}</strong> {shown.idea}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            {isOver ? (
              <MainButton onClick={() => start(true)}>Practise again</MainButton>
            ) : (
              <PlainButton onClick={() => start(true)}>Start over</PlainButton>
            )}
            <PlainButton
              onClick={() => {
                setPractising(false);
                goTo(0);
              }}
            >
              Back to the moves
            </PlainButton>
          </div>
        </>
      ) : (
        <>
          <ol className="-mx-3">
            {moves.map(({ san, idea }, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => goTo(i + 1)}
                  aria-current={current === i + 1 ? 'step' : undefined}
                  className="grid min-h-11 w-full cursor-pointer grid-cols-[1.8rem_3.8rem_minmax(0,1fr)] items-center rounded-sm px-3 py-1.5 text-left leading-snug hover:bg-code focus-visible:outline-2 focus-visible:outline-accent aria-[current]:bg-[#2b2a22] aria-[current]:text-heading"
                >
                  <span className="text-muted">{i % 2 === 0 && `${i / 2 + 1}.`}</span>
                  <strong
                    className={`font-semibold ${(i % 2 === 0) === (side === 'white') ? 'text-accent' : 'text-muted'}`}
                  >
                    {san}
                  </strong>
                  <span>{idea}</span>
                </button>
              </li>
            ))}
          </ol>
          <MainButton className="mt-5" onClick={() => start(true)}>
            Practise it from memory
          </MainButton>
        </>
      )}

      {(!practising || isOver) && children}
    </BoardAndWords>
  );
}
