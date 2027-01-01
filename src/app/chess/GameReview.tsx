'use client';
// One game, replayed. It stops at the few moves that cost you most and turns each into a lesson.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { teach, type Lesson } from '@/lib/chess/review/coach';
import type { Side } from '@/lib/chess/review/games';
import { gradeMove, hasLesson, settledEvaluation, stopsReplay, type GradedMove } from '@/lib/chess/review/grade';
import { findUci, type ParsedGame } from '@/lib/chess/review/pgn';
import { winChance } from '@/lib/chess/review/score';
import { gameHash } from '@/lib/chess/review/share';
import { parseFen } from '@/lib/chess/rules/fen';
import { playMove, startGame } from '@/lib/chess/rules/game';
import { WHITE } from '@/lib/chess/rules/pieces';
import Board, { type BoardProps } from './Board';
import { BoardAndWords, MainButton, PlainButton, showBoard, Stepper } from './controls';
import { GRADES, HABITS } from './grades';
import LessonPanel, { type Stage, type Trial } from './LessonPanel';
import MoveList from './MoveList';
import { useAnalysis } from './useAnalysis';
import WinGraph from './WinGraph';

export interface OpenGame {
  id: string;
  title: string;
  detail: string;
  /** Where it was played. */
  link?: string;
  youAre: Side;
  parsed: ParsedGame;
}

interface OpenLesson {
  /** Index of the move being explained. */
  index: number;
  stage: Stage;
  step: number;
  /** Whether the line is playing by itself. */
  running: boolean;
  hintShown: boolean;
  trial: Trial | null;
}

/** Stopping at every mistake would wear a beginner out. */
const MOMENTS = 3;
const MOVE_MS = 1000;
/** Lines are slower than the game, to leave time to read each caption. */
const STEP_MS = 2200;

const squares = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4) });

/** What a move cost. A missed checkmate counts even when the game was still won. */
const cost = ({ grade, before, after }: GradedMove) => Math.max(before - after, grade === 'missedMate' ? 20 : 0);

export default function GameReview({ game }: { game: OpenGame }) {
  const { parsed, youAre } = game;
  const { plies, startFen } = parsed;
  const { evaluations, failed, evaluate } = useAnalysis(game.id, parsed);
  const isAnalysed = evaluations.length === plies.length + 1;

  /** How many moves have been played on the board. */
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState<OpenLesson | null>(null);
  /** The move whose lesson was just shown, so playing on doesn't show it again. */
  const [explained, setExplained] = useState<number | null>(null);
  const trialNumber = useRef(0);

  const startsWhite = useMemo(() => parseFen(startFen).turn === WHITE, [startFen]);
  const isYours = useCallback(
    (index: number) => ((index % 2 === 0) === startsWhite) === (youAre === 'white'),
    [startsWhite, youAre],
  );

  const graded = useMemo(
    () => evaluations.slice(1).map((after, i) => gradeMove(plies[i].uci, evaluations[i], after)),
    [evaluations, plies],
  );
  const lessons = useMemo(() => {
    const found = new Map<number, Lesson>();
    if (!isAnalysed) return found;
    graded.forEach((move, i) => {
      if (isYours(i) && hasLesson(move.grade)) found.set(i, teach(plies[i], evaluations[i], evaluations[i + 1], move));
    });
    return found;
  }, [isAnalysed, graded, evaluations, plies, isYours]);
  const { moments, others } = useMemo(() => {
    const big = [...lessons.keys()].filter((i) => stopsReplay(graded[i].grade));
    const worst = [...big].sort((a, b) => cost(graded[b]) - cost(graded[a])).slice(0, MOMENTS);
    return { moments: big.filter((i) => worst.includes(i)), others: big.filter((i) => !worst.includes(i)) };
  }, [lessons, graded]);
  const chances = useMemo(
    () => evaluations.map((e, i) => (isYours(i) ? winChance(e) : 100 - winChance(e))),
    [evaluations, isYours],
  );

  const lesson = open ? lessons.get(open.index) : undefined;
  const steps = (open?.stage !== 'think' && open && lesson?.[open.stage].steps) || [];

  const showLesson = useCallback((index: number, stage: Stage = 'problem') => {
    trialNumber.current++;
    showBoard();
    setCurrent(index + 1);
    // Your own move is already on the board when the lesson starts.
    setOpen({ index, stage, step: stage === 'problem' ? 1 : 0, running: true, hintShown: false, trial: null });
  }, []);
  const goTo = useCallback(
    (index: number) => {
      setPlaying(false);
      setOpen(null);
      setExplained(null);
      setCurrent(Math.max(0, Math.min(plies.length, index)));
    },
    [plies.length],
  );
  const togglePlay = useCallback(() => {
    if (!playing && current === plies.length) {
      setCurrent(0);
      setExplained(null);
    }
    setPlaying(!playing);
  }, [playing, current, plies.length]);
  const closeLesson = (playOn: boolean) => {
    setExplained(open?.index ?? null);
    setOpen(null);
    setPlaying(playOn && current < plies.length);
  };

  // Play the game, stopping to explain. The moments to stop at are only known once every move is checked.
  const last = current - 1;
  const stopsHere = moments.includes(last) && explained !== last;
  const isWaiting = playing && !isAnalysed && !failed;
  useEffect(() => {
    if (!playing || open || isWaiting) return;
    const timer = setTimeout(() => {
      if (stopsHere) showLesson(last);
      else if (current < plies.length) setCurrent(current + 1);
      else setPlaying(false);
    }, MOVE_MS);
    return () => clearTimeout(timer);
  }, [playing, open, isWaiting, stopsHere, last, current, plies.length, showLesson]);

  // Act out the line of the open lesson.
  const step = open?.step ?? 0;
  const running = open?.running && step < steps.length;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setOpen((o) => o && { ...o, step: o.step + 1 }), STEP_MS);
    return () => clearTimeout(timer);
  }, [running, step, open?.stage, open?.index]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest('input, textarea') || event.metaKey || event.altKey || event.ctrlKey) return;
      if (event.key === 'ArrowLeft') goTo(current - 1);
      else if (event.key === 'ArrowRight') goTo(current + 1);
      // Space on a button or link already presses it.
      else if (event.key === ' ' && !open && !target.closest('button, a')) togglePlay();
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, togglePlay, current, open]);

  const tryMove = async (uci: string) => {
    if (!open) return;
    const { index } = open;
    const { fenBefore } = plies[index];
    const move = findUci(parseFen(fenBefore), uci);
    if (!move) return;
    const next = playMove(startGame(fenBefore), move);
    const trial: Trial = { uci, san: next.history[0], fen: next.fen, verdict: 'checking' };
    const number = ++trialNumber.current;
    const show = (update: Partial<Trial>) => {
      // Ignore answers about a move that has since been taken back.
      if (number === trialNumber.current) setOpen((o) => o && { ...o, trial: { ...trial, ...update } });
    };
    show({});
    if (uci === evaluations[index].line[0]) return show({ verdict: 'best' });
    try {
      const after = settledEvaluation({ ...plies[index], status: next.status }, true) ?? (await evaluate(next.fen));
      const { grade } = gradeMove(uci, evaluations[index], after);
      if (!hasLesson(grade)) return show({ verdict: 'fine' });
      const reply = after.line[0];
      const answer = reply && findUci(parseFen(next.fen), reply);
      show({
        verdict: 'worse',
        reply: answer ? { san: playMove(startGame(next.fen), answer).history[0], ...squares(reply) } : undefined,
      });
    } catch {
      show({ verdict: 'unknown' });
    }
  };

  const badgeFor = (index: number): BoardProps['badge'] => {
    const move = graded[index];
    // Only verdicts worth stopping for. A tick on every move is noise.
    if (!move || !(hasLesson(move.grade) || move.grade === 'best')) return;
    const { symbol, mark } = GRADES[move.grade];
    return { square: plies[index].uci.slice(2, 4), text: symbol, color: mark };
  };

  const view = ((): Omit<BoardProps, 'label' | 'orientation' | 'onMove'> => {
    if (!open || !lesson) {
      const ply = plies[last];
      return { fen: ply?.fenAfter ?? startFen, lastMove: ply && squares(ply.uci), badge: badgeFor(last) };
    }
    const { fenBefore } = plies[open.index];
    if (open.stage === 'think') {
      const { trial, hintShown } = open;
      if (trial) {
        return {
          fen: trial.fen,
          lastMove: squares(trial.uci),
          arrows: trial.reply && [{ ...trial.reply, tone: 'bad' }],
        };
      }
      if (!hintShown) return { fen: fenBefore };
      const tone = lesson.theme === 'missedMate' ? 'hint' : 'bad';
      return { fen: fenBefore, arrows: lesson.think.arrows.map((a) => ({ ...a, tone })), rings: lesson.think.rings };
    }
    const shown = steps[step - 1];
    const next = steps[step];
    const isBetter = open.stage === 'better';
    return {
      fen: shown?.fenAfter ?? fenBefore,
      lastMove: shown,
      // Point first, then move: the arrow is the thought before the move.
      arrows: next && [
        { from: next.from, to: next.to, tone: isBetter === next.byYou ? (isBetter ? 'good' : 'bad') : 'hint' },
      ],
      badge: !isBetter && step === 1 ? badgeFor(open.index) : undefined,
    };
  })();

  const firstNumber = Number(startFen.split(' ')[5]);
  const moveName = (index: number) => {
    const slot = index + (startsWhite ? 0 : 1);
    return `${firstNumber + Math.floor(slot / 2)}${slot % 2 ? '…' : '.'} ${plies[index].san}`;
  };

  const place = open ? moments.indexOf(open.index) : -1;
  const nextMoment = open ? moments.find((index) => index > open.index) : undefined;

  return (
    <BoardAndWords
      board={
        <>
          <Board
            label={
              open?.stage === 'think'
                ? 'Your position before the mistake. Find a better move.'
                : current
                  ? `The board after ${moveName(last)}`
                  : 'The starting position'
            }
            orientation={youAre}
            onMove={open?.stage === 'think' && !open.trial ? tryMove : undefined}
            {...view}
          />
          <WinGraph
            chances={chances}
            total={plies.length}
            current={current}
            marks={moments.map((index) => ({ index: index + 1, color: GRADES[graded[index].grade].mark }))}
            onSelect={goTo}
          />
          <Stepper current={current} total={plies.length} onStep={goTo}>
            <PlainButton className="min-w-44" onClick={open ? () => closeLesson(false) : togglePlay}>
              {open ? 'Back to the game' : playing ? 'Pause' : 'Play the game'}
            </PlainButton>
          </Stepper>
        </>
      }
    >
      <p className="text-md text-muted">
        {game.title}. {game.detail}{' '}
        {game.link && (
          <a href={game.link} target="_blank" rel="noopener noreferrer" data-private>
            See the original
          </a>
        )}
      </p>

      <div className="mt-6">
        {open && lesson ? (
          <LessonPanel
            moveName={moveName(open.index)}
            ply={plies[open.index]}
            grade={graded[open.index].grade}
            lesson={lesson}
            stage={open.stage}
            step={step}
            hintShown={open.hintShown}
            trial={open.trial}
            onStage={(stage) => showLesson(open.index, stage)}
            onStep={(to) => setOpen({ ...open, step: to, running: false })}
            onReplay={() => showLesson(open.index, open.stage)}
            onHint={() => {
              trialNumber.current++;
              setOpen({ ...open, hintShown: true, trial: null });
            }}
            onRetry={() => setOpen({ ...open, trial: null })}
            onContinue={() => closeLesson(true)}
            onNext={nextMoment === undefined ? undefined : () => showLesson(nextMoment)}
          />
        ) : (
          <div className="flex flex-col gap-5">
            {failed ? (
              <p>
                Stockfish stopped, so some moves have no verdict. You can still step through the game, or reload the page
                to try again.
              </p>
            ) : isAnalysed ? (
              <Summary
                lessons={lessons}
                moments={moments}
                others={others}
                graded={graded}
                moveName={moveName}
                onOpen={showLesson}
              />
            ) : (
              <label className="block">
                {isWaiting ? 'Nearly there. The game plays once every move is checked…' : 'Checking every move…'}
                <progress
                  className="mt-2 block h-1.5 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-accent"
                  value={evaluations.length}
                  max={plies.length + 1}
                />
              </label>
            )}
            {lessons.has(last) && !moments.includes(last) && (
              <PlainButton className="self-start" onClick={() => showLesson(last)}>
                Explain {moveName(last)}
              </PlainButton>
            )}
            <MoveList
              plies={plies}
              graded={graded}
              current={current}
              firstNumber={firstNumber}
              blackStarts={!startsWhite}
              onSelect={goTo}
            />
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-line pt-3 text-md text-muted">
        <span>{place >= 0 && moments.length > 1 && `Moment ${place + 1} of ${moments.length} worth looking at`}</span>
        <CopyLink hash={gameHash(parsed, youAre)} />
      </div>
    </BoardAndWords>
  );
}

/** What to take away from the game: one habit, then the moments behind it. */
function Summary({
  lessons,
  moments,
  others,
  graded,
  moveName,
  onOpen,
}: {
  lessons: Map<number, Lesson>;
  moments: number[];
  others: number[];
  graded: readonly GradedMove[];
  moveName: (index: number) => string;
  onOpen: (index: number) => void;
}) {
  if (moments.length === 0) {
    return <p className="text-xl text-heading">No mistakes big enough to stop for. Well played.</p>;
  }
  const counts = new Map<Lesson['theme'], number>();
  for (const index of [...moments, ...others]) {
    const { theme } = lessons.get(index)!;
    counts.set(theme, (counts.get(theme) ?? 0) + 1);
  }
  const [[theme, count]] = [...counts].sort((a, b) => b[1] - a[1]);
  const list = (indexes: number[]) => (
    <ul>
      {indexes.map((index) => {
        const { symbol, text, label } = GRADES[graded[index].grade];
        return (
          <li key={index} className="border-b border-line">
            <button
              type="button"
              onClick={() => onOpen(index)}
              className="group grid min-h-11 w-full cursor-pointer grid-cols-[1.75rem_5.5rem_minmax(0,1fr)] items-baseline py-2 text-left leading-snug focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span title={label} className={`font-bold ${text}`}>
                {symbol}
              </span>
              <strong className="font-semibold text-heading">{moveName(index)}</strong>
              <span className="group-hover:underline">{lessons.get(index)!.headline}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
  return (
    <div>
      <h2 className="text-xl leading-snug font-medium text-heading">{HABITS[theme]}</h2>
      <p className="mt-1 mb-3 text-muted">
        {count === 1
          ? 'That’s the habit to work on after this game.'
          : `That habit would have helped ${count} times in this game.`}
      </p>
      {list(moments)}
      {others.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer text-muted hover:text-heading">
            {others.length === 1 ? 'One smaller mistake' : `${others.length} smaller mistakes`}
          </summary>
          <div className="mt-1">{list(others)}</div>
        </details>
      )}
      <MainButton className="mt-5" onClick={() => onOpen(moments[0])}>
        {moments.length === 1 ? 'Go through it' : 'Start with the first one'}
      </MainButton>
    </div>
  );
}

function CopyLink({ hash }: { hash: string }) {
  const [state, setState] = useState<'ready' | 'copied' | 'failed'>('ready');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}/chess/${hash}`);
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('ready'), 3000);
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      className="cursor-pointer underline decoration-[#555] underline-offset-[2.5px] hover:text-heading focus-visible:outline-2 focus-visible:outline-accent"
    >
      {state === 'copied'
        ? 'Copied'
        : state === 'failed'
          ? 'Copy the address from your browser instead'
          : 'Copy a link to this game'}
    </button>
  );
}
