import { useEffect, useRef } from 'react';

import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { Media } from '../types';

export type LightboxImage = { media: Media; alt: string };

const controlClass =
  'inline-flex size-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20';

/**
 * Full-screen image viewer on the native <dialog>: focus trap, Escape and the
 * backdrop close it; arrow keys switch images.
 */
export function Lightbox({
  images,
  index,
  label,
  onChange,
  onClose,
}: {
  images: LightboxImage[];
  index: number | null;
  label: string;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const current = index === null ? null : images[index];

  useEffect(() => {
    const element = dialog.current;

    if (!element) {
      return;
    }

    if (index !== null && !element.open) {
      element.showModal();
    } else if (index === null && element.open) {
      element.close();
    }
  }, [index]);

  const step = (direction: -1 | 1) => {
    if (index !== null) {
      onChange((index + direction + images.length) % images.length);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          step(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-ink/90"
    >
      {current && (
        <div
          className="flex size-full flex-col items-center justify-center gap-4 p-4 pt-20 sm:p-10 sm:pt-20"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <img
            src={current.media.src}
            width={current.media.width}
            height={current.media.height}
            alt={current.alt}
            className="max-h-[78dvh] w-auto max-w-full rounded-card object-contain"
          />
          <p
            className="flex flex-col items-center gap-1 text-center text-sm text-white/85"
            aria-live="polite"
          >
            <span>{current.alt}</span>
            <span className="tabular-nums text-white/70">
              {t('site.slideCounter', {
                current: (index ?? 0) + 1,
                total: images.length,
              })}
            </span>
          </p>
          <div className="absolute top-4 right-4 flex gap-2 sm:top-6 sm:right-6">
            <button
              type="button"
              onClick={onClose}
              className={`${controlClass} order-last`}
            >
              <X aria-hidden="true" size={24} strokeWidth={1.75} />
              <span className="sr-only">{t('site.close')}</span>
            </button>
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  className={controlClass}
                >
                  <ArrowLeft aria-hidden="true" size={22} strokeWidth={1.75} />
                  <span className="sr-only">{t('site.previous')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  className={controlClass}
                >
                  <ArrowRight aria-hidden="true" size={22} strokeWidth={1.75} />
                  <span className="sr-only">{t('site.next')}</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
