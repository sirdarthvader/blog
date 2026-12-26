'use client';
import { useEffect, useState } from 'react';
import { spotifyId, type Left, type Now, type Pond, type Top, type Track } from './spotify';

type Answers = { now: Now; top: Top; pond: Pond };

/**
 * Asks /api/spotify/<what>. `undefined` while loading, `null` when Spotify has nothing or isn't answering.
 * With `refreshSeconds`, asks again on that interval while the tab is visible.
 * `pnpm dev` has no Netlify functions, so it shows the made-up songs in spotifySample.ts.
 */
export function useSpotify<K extends keyof Answers>(what: K, refreshSeconds?: number) {
  const [answer, setAnswer] = useState<Answers[K] | null>();

  useEffect(() => {
    let stopped = false;

    async function load() {
      try {
        const next = await ask(what);
        if (!stopped) setAnswer(next);
      } catch {
        // Keep showing the last answer if a refresh fails.
        if (!stopped) setAnswer((last) => last ?? null);
      }
    }

    load();
    if (!refreshSeconds) return () => void (stopped = true);

    const timer = setInterval(() => document.visibilityState === 'visible' && load(), refreshSeconds * 1000);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [what, refreshSeconds]);

  return answer;
}

async function ask<K extends keyof Answers>(what: K): Promise<Answers[K] | null> {
  if (process.env.NODE_ENV === 'development') {
    const { sample } = await import('./spotifySample');
    return sample[what];
  }
  const response = await fetch(`/api/spotify/${what}`);
  if (!response.ok) throw new Error(`Spotify data: ${response.status}`);
  return response.json();
}

/** Songs matching what a visitor typed. */
export async function searchSongs(query: string): Promise<Track[]> {
  if (process.env.NODE_ENV === 'development') return (await import('./spotifySample')).searchSample(query);
  const response = await fetch(`/api/spotify/search?${new URLSearchParams({ q: query })}`);
  if (!response.ok) throw new Error(`Spotify search: ${response.status}`);
  return response.json();
}

/** Drops a song in the pond. */
export async function leaveSong(song: Track): Promise<Left> {
  if (process.env.NODE_ENV === 'development') return 'added';
  try {
    const response = await fetch('/api/spotify/leave', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: spotifyId(song.url) }),
    });
    // Netlify's own limit answers 429 without a result.
    return (await response.json().catch(() => ({}))).result ?? (response.status === 429 ? 'full' : 'failed');
  } catch {
    return 'failed';
  }
}
