// What the browser remembers between visits. None of it leaves the device.
import { ENGINE } from './engine';
import type { Site } from './games';
import type { Evaluation } from './score';

/** Finished analyses, so a game opens at once the second time. All of it can be worked out again. */
const STORE = 'evaluations';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('chess-reviews', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(
  mode: 'readonly' | 'readwrite',
  work: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE, mode);
      const request = work(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

const keyOf = (gameId: string) => `${ENGINE}:${gameId}`;

export const loadEvaluations = (gameId: string): Promise<Evaluation[] | undefined> =>
  run('readonly', (store) => store.get(keyOf(gameId)));

export const saveEvaluations = (gameId: string, evaluations: Evaluation[]): Promise<unknown> =>
  run('readwrite', (store) => store.put(evaluations, keyOf(gameId)));

/** The ids of the games this engine has been through. */
export const reviewedGames = async (): Promise<Set<string>> => {
  const keys = (await run('readonly', (store) => store.getAllKeys())).map(String);
  return new Set(keys.filter((key) => key.startsWith(keyOf(''))).map((key) => key.slice(keyOf('').length)));
};

export interface Player {
  site: Site;
  names: Partial<Record<Site, string>>;
}

const PLAYER = 'chess:player';

export function loadPlayer(): Player | null {
  try {
    return JSON.parse(localStorage.getItem(PLAYER) ?? 'null');
  } catch {
    return null;
  }
}

export function savePlayer(player: Player): void {
  try {
    localStorage.setItem(PLAYER, JSON.stringify(player));
  } catch {
    // Without storage the name just has to be typed again next time.
  }
}
