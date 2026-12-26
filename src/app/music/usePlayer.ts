import { useCallback, useRef, useState } from 'react';
import type { Track } from '@/lib/spotify';

// Spotify's player for other websites: developer.spotify.com/documentation/embeds/references/iframe-api
type Controller = {
  loadEntity(url: string): void;
  play(): void;
  destroy(): void;
  addListener(event: 'ready', listener: () => void): void;
};
type PlayerApi = {
  createController(
    element: HTMLElement,
    options: { url: string; width: string; height: number },
    callback: (controller: Controller) => void,
  ): void;
};
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: PlayerApi) => void;
  }
}

let api: Promise<PlayerApi> | undefined;

/** Loaded on the first play, so Spotify's script and cookies don't reach people who only read the page. */
function loadApi() {
  api ??= new Promise<PlayerApi>((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.onerror = () => {
      api = undefined;
      script.remove();
      reject(new Error("Spotify's player didn't load"));
    };
    document.body.append(script);
  });
  return api;
}

/** Plays songs in one Spotify player, placed inside the element that gets `ref`. */
export function usePlayer() {
  const [song, setSong] = useState<Track>();
  const [failed, setFailed] = useState(false);
  const controller = useRef<Controller>(undefined);
  const wanted = useRef<string>(undefined);

  // Runs when the element appears, which is right after the first song is picked.
  const ref = useCallback((element: HTMLDivElement | null) => {
    if (!element) return;
    let gone = false;
    // Spotify replaces the element it's given, so give it one React doesn't know about.
    const slot = element.appendChild(document.createElement('div'));
    loadApi().then(
      (player) => {
        if (gone || !wanted.current) return;
        const first = wanted.current;
        player.createController(slot, { url: first, width: '100%', height: 152 }, (created) => {
          if (gone) return created.destroy();
          controller.current = created;
          created.addListener('ready', () => created.play());
          if (wanted.current && wanted.current !== first) created.loadEntity(wanted.current);
        });
      },
      () => !gone && setFailed(true),
    );
    return () => {
      gone = true;
      controller.current?.destroy();
      controller.current = undefined;
      element.replaceChildren();
    };
  }, []);

  function play(next: Track) {
    wanted.current = next.url;
    setSong(next);
    controller.current?.loadEntity(next.url);
    controller.current?.play();
  }

  return { ref, song, failed, play };
}
