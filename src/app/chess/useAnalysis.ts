import { useCallback, useEffect, useRef, useState } from 'react';
import { Engine } from '@/lib/chess/review/engine';
import { settledEvaluation } from '@/lib/chess/review/grade';
import type { ParsedGame } from '@/lib/chess/review/pgn';
import type { Evaluation } from '@/lib/chess/review/score';
import { loadEvaluations, saveEvaluations } from '@/lib/chess/review/storage';

/**
 * Evaluates every position of a game. Entry 0 is the start position and entry n the one after move n.
 * Positions are worked on side by side, and the list grows as far as there are no gaps in it.
 */
export function useAnalysis(gameId: string, game: ParsedGame) {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [failed, setFailed] = useState(false);
  const engine = useRef<Engine | null>(null);

  useEffect(() => {
    let cancelled = false;

    const analyse = async () => {
      const { plies, startFen } = game;
      // Reading the saved copy is only a shortcut, so carry on without it.
      const saved = await loadEvaluations(gameId).catch(() => undefined);
      if (cancelled) return;
      if (saved?.length === plies.length + 1) return setEvaluations(saved);

      const stockfish = (engine.current ??= new Engine());
      const results: Evaluation[] = [];
      let ready = 0;
      await Promise.all(
        [startFen, ...plies.map((ply) => ply.fenAfter)].map(async (fen, i) => {
          const settled = i > 0 ? settledEvaluation(plies[i - 1], i === plies.length) : null;
          results[i] = settled ?? (await stockfish.evaluate(fen));
          if (cancelled || !results[ready]) return;
          while (results[ready]) ready++;
          setEvaluations(results.slice(0, ready));
        }),
      );
      if (!cancelled) await saveEvaluations(gameId, results).catch(() => undefined);
    };
    analyse().catch(() => !cancelled && setFailed(true));

    return () => {
      cancelled = true;
      engine.current?.dispose();
      engine.current = null;
    };
  }, [gameId, game]);

  /** For a move the player is trying out, so it goes ahead of everything else. */
  const evaluate = useCallback((fen: string) => (engine.current ??= new Engine()).evaluate(fen, true), []);

  return { evaluations, failed, evaluate };
}
