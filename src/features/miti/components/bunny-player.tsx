'use client';

import { useEffect, useRef, useState } from 'react';

import { useTranslation } from 'react-i18next';

type PlayerJs = {
  on(event: 'ready' | 'pause' | 'ended' | 'error', callback: () => void): void;
  on(event: 'timeupdate', callback: (value: { seconds: number; duration: number }) => void): void;
  setCurrentTime(seconds: number): void;
};

declare global {
  interface Window {
    playerjs?: { Player: new (element: HTMLIFrameElement) => PlayerJs };
  }
}

const SCRIPT_ID = 'bunny-playerjs';
const SCRIPT_SRC = 'https://assets.mediadelivery.net/playerjs/playerjs-latest.min.js';
let scriptPromise: Promise<void> | null = null;

function loadPlayerJs(): Promise<void> {
  if (window.playerjs?.Player) {
    return Promise.resolve();
  }
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('playerjs'));
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

/**
 * The Bunny Stream embed with resume and progress tracking (ported from the
 * legacy MITI app): the position is saved about every 15 seconds, on pause,
 * at the end and when the player is closed. The server keeps the maximum.
 */
export function BunnyPlayer({
  playerUrl,
  title,
  initialSeconds,
  durationSeconds,
  onProgress,
}: {
  playerUrl: string;
  title: string;
  initialSeconds: number;
  durationSeconds: number;
  onProgress: (seconds: number, completed: boolean) => Promise<unknown>;
}) {
  const { t } = useTranslation();
  const frame = useRef<HTMLIFrameElement>(null);
  const latest = useRef(initialSeconds);
  const saved = useRef(initialSeconds);
  const report = useRef(onProgress);
  const [error, setError] = useState(false);

  useEffect(() => {
    report.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    let disposed = false;
    let pending: { seconds: number; completed: boolean } | null = null;
    let inFlight = false;

    const persist = async (seconds: number, completed: boolean) => {
      pending = { seconds: Math.max(0, Math.floor(seconds)), completed };
      if (inFlight) {
        return;
      }
      inFlight = true;
      try {
        while (pending) {
          const current = pending;
          pending = null;
          await report.current(current.seconds, current.completed).catch(() => undefined);
          saved.current = Math.max(saved.current, current.seconds);
        }
      } finally {
        inFlight = false;
      }
    };

    loadPlayerJs()
      .then(() => {
        if (disposed || !frame.current || !window.playerjs) {
          return;
        }
        const player = new window.playerjs.Player(frame.current);
        player.on('ready', () => {
          if (initialSeconds > 3 && durationSeconds > 0 && initialSeconds < durationSeconds - 5) {
            player.setCurrentTime(initialSeconds);
          }
        });
        player.on('timeupdate', ({ seconds, duration }) => {
          latest.current = Math.max(0, Number(seconds) || 0);
          const total = Number(duration) || durationSeconds;
          if (latest.current - saved.current >= 15) {
            void persist(latest.current, false);
          }
          if (total > 0 && latest.current >= total - 2) {
            void persist(total, true);
          }
        });
        player.on('pause', () => void persist(latest.current, false));
        player.on('ended', () => void persist(durationSeconds || latest.current, true));
        player.on('error', () => setError(true));
      })
      .catch(() => setError(true));

    return () => {
      disposed = true;
      if (latest.current > saved.current) {
        void report.current(Math.floor(latest.current), false).catch(() => undefined);
      }
    };
  }, [playerUrl, initialSeconds, durationSeconds]);

  return (
    <div className="relative aspect-video overflow-hidden rounded-card bg-[#17121f]">
      {error && (
        <p role="alert" className="absolute inset-x-0 bottom-0 z-10 bg-black/70 px-4 py-2 text-sm text-red-200">
          {t('miti.player.error')}
        </p>
      )}
      <iframe
        ref={frame}
        src={playerUrl}
        title={title}
        className="absolute inset-0 size-full border-0"
        loading="eager"
        allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    </div>
  );
}
