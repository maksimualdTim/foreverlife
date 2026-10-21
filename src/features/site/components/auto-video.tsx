import { useEffect, useRef } from 'react';

import { prefersReducedMotion } from '../hooks';
import type { VideoMedia } from '../types';

/**
 * Muted, inline video that plays only while visible (never for visitors who
 * prefer reduced motion) and pauses as soon as it leaves the viewport.
 * Attach the source only when visible: browsers may fetch controlled videos
 * despite preload="none". Unmounting also cancels outstanding media downloads.
 */
export function AutoVideo({
  video,
  label,
  className,
}: {
  video: VideoMedia;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    if (!('IntersectionObserver' in window)) {
      element.src = video.src;
      return () => {
        element.pause();
        element.removeAttribute('src');
        element.load();
      };
    }

    element.muted = true;

    const loadSource = () => {
      if (!element.getAttribute('src')) {
        element.src = video.src;
      }
    };

    let disposed = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (disposed) {
          return;
        }

        if (entry.isIntersecting) {
          loadSource();
        }

        if (entry.isIntersecting && !prefersReducedMotion()) {
          if (element.muted) {
            void element.play().catch(() => undefined);
          }
        } else if (!element.paused) {
          element.pause();
        }
      },
      { threshold: 0.6 },
    );

    observer.observe(element);

    return () => {
      disposed = true;
      observer.disconnect();
      element.pause();
      element.removeAttribute('src');
      element.load();
    };
  }, [video.src]);

  return (
    <video
      ref={ref}
      controls
      muted
      loop
      playsInline
      preload="none"
      poster={video.poster}
      width={1200}
      height={900}
      aria-label={label}
      className={className}
      onPlay={(event) => {
        if (!event.currentTarget.muted) {
          document.querySelectorAll('video').forEach((other) => {
            if (other !== event.currentTarget) {
              other.pause();
            }
          });
        }
      }}
    />
  );
}
