// One of your moves, explained in three parts: what went wrong, how to think, and the better move.
import type { Lesson, Step } from '@/lib/chess/review/coach';
import type { Grade } from '@/lib/chess/review/grade';
import type { Ply } from '@/lib/chess/review/pgn';
import { MainButton, PlainButton, Tabs } from './controls';
import { GRADES } from './grades';

export type Stage = 'problem' | 'think' | 'better';

/** A move you tried yourself while looking for the better one. */
export interface Trial {
  uci: string;
  san: string;
  fen: string;
  verdict: 'checking' | 'best' | 'fine' | 'worse' | 'unknown';
  reply?: { san: string; from: string; to: string };
}

const STAGES: { key: Stage; name: string }[] = [
  { key: 'problem', name: 'What went wrong' },
  { key: 'think', name: 'How to think' },
  { key: 'better', name: 'The better move' },
];

type Props = {
  moveName: string;
  ply: Ply;
  grade: Grade;
  lesson: Lesson;
  stage: Stage;
  /** How many moves of the current line are on the board. */
  step: number;
  hintShown: boolean;
  trial: Trial | null;
  onStage: (stage: Stage) => void;
  onStep: (step: number) => void;
  onReplay: () => void;
  onHint: () => void;
  onRetry: () => void;
  onContinue: () => void;
  /** Missing on the last of the moments worth looking at. */
  onNext?: () => void;
};

export default function LessonPanel(props: Props) {
  const { moveName, ply, grade, lesson, stage, step, hintShown, trial } = props;
  return (
    <>
      <p className={`font-semibold ${GRADES[grade].text}`}>
        {GRADES[grade].label}: {moveName}
      </p>
      <h2 className="mt-0.5 text-[1.65rem] leading-tight font-medium text-heading">{lesson.headline}</h2>
      {ply.spent !== undefined && ply.clock !== undefined && (
        <p className="mt-1 text-md text-muted">
          You spent {Math.round(ply.spent)} {Math.round(ply.spent) === 1 ? 'second' : 'seconds'} on it, with{' '}
          {clockText(ply.clock)} left.
        </p>
      )}

      <div className="mt-4 mb-3">
        <Tabs label="Parts of this lesson" tabs={STAGES} current={stage} onPick={props.onStage} />
      </div>

      {stage === 'problem' && (
        <>
          <p>{lesson.problem.text}</p>
          <Line steps={lesson.problem.steps} step={step} onStep={props.onStep} />
          <div className="mt-5 flex flex-wrap gap-3">
            <MainButton onClick={() => props.onStage('think')}>How could I have seen it?</MainButton>
            <PlainButton onClick={props.onReplay}>Show it again</PlainButton>
          </div>
        </>
      )}

      {stage === 'think' && (
        <>
          <p className="text-muted">Back to your position. Before you moved, the question to ask was:</p>
          <p className="mt-1 text-xl leading-snug font-medium text-heading">{lesson.think.question}</p>
          {hintShown && <p className="mt-3">{lesson.think.hint}</p>}
          <p aria-live="polite" className="mt-3">
            <TrialResult trial={trial} />
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {trial && trial.verdict !== 'checking' && trial.verdict !== 'best' && (
              <MainButton onClick={props.onRetry}>Try another move</MainButton>
            )}
            {!hintShown && <PlainButton onClick={props.onHint}>Give me a hint</PlainButton>}
            <PlainButton onClick={() => props.onStage('better')}>Show the better move</PlainButton>
          </div>
        </>
      )}

      {stage === 'better' && (
        <>
          <p>{lesson.better.text}</p>
          <Line steps={lesson.better.steps} step={step} onStep={props.onStep} />
          <div className="mt-5 flex flex-wrap gap-3">
            {props.onNext && <MainButton onClick={props.onNext}>Next moment</MainButton>}
            <PlainButton onClick={props.onContinue}>Keep playing from here</PlainButton>
            <PlainButton onClick={props.onReplay}>Show it again</PlainButton>
          </div>
        </>
      )}
    </>
  );
}

function TrialResult({ trial }: { trial: Trial | null }) {
  if (!trial) return 'Find a better move on the board.';
  const { san, verdict, reply } = trial;
  switch (verdict) {
    case 'checking':
      return `Checking ${san}…`;
    case 'best':
      return <span className={GRADES.best.text}>Yes, {san} is the best move.</span>;
    case 'fine':
      return <span className={GRADES.good.text}>{san} is good too. The engine likes another move slightly more.</span>;
    case 'worse':
      return (
        <span className={GRADES.mistake.text}>
          {san} isn’t it.{reply && ` They would answer ${reply.san}, shown by the arrow.`}
        </span>
      );
    case 'unknown':
      return `Stockfish stopped, so ${san} can’t be checked. Reload the page.`;
  }
}

/** The moves being acted out. Each one can be clicked to go back to it. */
const Line = ({ steps, step, onStep }: { steps: Step[]; step: number; onStep: (step: number) => void }) => (
  <ol className="-mx-3 mt-3">
    {steps.map(({ san, caption, byYou }, i) => (
      <li key={i}>
        <button
          type="button"
          onClick={() => onStep(i + 1)}
          aria-current={step === i + 1 ? 'step' : undefined}
          className={`grid min-h-11 w-full cursor-pointer grid-cols-[4.5rem_minmax(0,1fr)] items-center rounded-sm px-3 py-1.5 text-left leading-snug focus-visible:outline-2 focus-visible:outline-accent aria-[current]:bg-[#2b2a22] aria-[current]:text-heading ${i < step ? '' : 'text-muted'}`}
        >
          <strong className={`font-semibold ${byYou ? 'text-[#d9c8f5]' : 'text-[#ee8a62]'}`}>{san}</strong>
          <span>{caption}</span>
        </button>
      </li>
    ))}
  </ol>
);

const clockText = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
