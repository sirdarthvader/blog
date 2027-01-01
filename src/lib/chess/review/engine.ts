// Stockfish 19, running in the visitor's own browser. The files are in public/chess/engine/.
import type { Evaluation } from './score';

const SCRIPT = '/chess/engine/stockfish-19-lite-single.js';

/** Long enough to catch nearly every mistake people make, and the same wait on a slow phone. */
const THINK_MS = 300;

/** Saved with every analysis, so changing the engine or its time starts afresh. */
export const ENGINE = `stockfish-19-lite-${THINK_MS}ms`;

/** A worker that says nothing for this long has died. The first wait includes the download. */
const START_TIMEOUT = 60_000;
const SEARCH_TIMEOUT = 15_000;

interface Job {
  fen: string;
  tries: number;
  resolve: (evaluation: Evaluation) => void;
  reject: (error: Error) => void;
}

/** A few copies of Stockfish sharing one queue of positions. */
export class Engine {
  private readonly workers = new Set<Worker>();
  private readonly idle: Worker[] = [];
  private queue: Job[] = [];
  private stopped: Error | null = null;

  constructor(private readonly size = workerCount()) {
    // The rest wait for the first one, so the engine is downloaded once.
    this.start(() => {
      while (this.workers.size < this.size) this.start();
    });
  }

  /** The position must have at least one legal move. `urgent` ones jump the queue. */
  evaluate(fen: string, urgent = false): Promise<Evaluation> {
    return new Promise((resolve, reject) => {
      if (this.stopped) return reject(this.stopped);
      const job = { fen, tries: 0, resolve, reject };
      if (urgent) this.queue.unshift(job);
      else this.queue.push(job);
      this.next();
    });
  }

  dispose(): void {
    this.stop(new Error('Stockfish was closed'));
  }

  private start(onReady?: () => void): void {
    const worker = new Worker(SCRIPT);
    this.workers.add(worker);
    const timer = setTimeout(() => this.lose(worker), START_TIMEOUT);
    worker.onerror = () => {
      clearTimeout(timer);
      this.lose(worker);
    };
    worker.onmessage = ({ data }: MessageEvent<string>) => {
      if (data !== 'uciok') return;
      clearTimeout(timer);
      worker.postMessage('setoption name Hash value 16');
      this.idle.push(worker);
      this.next();
      onReady?.();
    };
    worker.postMessage('uci');
  }

  private next(): void {
    while (this.idle.length > 0 && this.queue.length > 0) this.search(this.idle.pop()!, this.queue.shift()!);
  }

  private search(worker: Worker, job: Job): void {
    let latest: Evaluation = { cp: 0, line: [] };
    const lost = () => {
      clearTimeout(timer);
      if (job.tries++ === 0 && !this.stopped) this.queue.unshift(job);
      else job.reject(new Error('Stockfish stopped'));
      this.lose(worker);
    };
    const timer = setTimeout(lost, SEARCH_TIMEOUT);
    worker.onerror = lost;
    worker.onmessage = ({ data }: MessageEvent<string>) => {
      const info = data.match(/ score (cp|mate) (-?\d+) .*? pv (.+)$/);
      // Bounds are half-finished guesses, so only exact scores count.
      if (info && !/ (upper|lower)bound /.test(data)) {
        const [, unit, value, line] = info;
        latest = { [unit]: Number(value), line: line.trim().split(' ') };
      } else if (data.startsWith('bestmove')) {
        clearTimeout(timer);
        job.resolve(latest);
        this.idle.push(worker);
        this.next();
      }
    };
    worker.postMessage(`position fen ${job.fen}`);
    worker.postMessage(`go movetime ${THINK_MS}`);
  }

  /** Carries on with the workers that are left, if there are any. */
  private lose(worker: Worker): void {
    worker.terminate();
    this.workers.delete(worker);
    if (this.workers.size === 0) this.stop(new Error('Stockfish stopped'));
    else this.next();
  }

  private stop(error: Error): void {
    this.stopped ??= error;
    for (const worker of this.workers) worker.terminate();
    this.workers.clear();
    this.idle.length = 0;
    for (const job of this.queue) job.reject(this.stopped);
    this.queue = [];
  }
}

/** Phones get two: more would use memory they may not have. */
function workerCount(): number {
  const most = matchMedia('(pointer: coarse)').matches ? 2 : 4;
  return Math.max(1, Math.min(most, (navigator.hardwareConcurrency || 2) - 1));
}
