import type { ReactNode } from 'react';

import { cn } from '@/components/ui/cn';

import { containerClass } from '../typography';

const tones = {
  night: 'bg-gradient-to-br from-night to-night-soft text-white',
  /** Flat night, so photographs can fade into it without a seam. */
  nightSolid: 'bg-night text-white',
  white: 'bg-white text-ink',
};

/**
 * Full-bleed band that escapes the shell container (dark hero, CTA, white
 * section) while keeping its content on the 1200px grid.
 */
export function Band({
  tone,
  id,
  labelledBy,
  className,
  innerClassName,
  backdrop,
  children,
}: {
  tone: keyof typeof tones;
  id?: string;
  labelledBy?: string;
  className?: string;
  innerClassName?: string;
  /** Full-bleed layer behind the content (photograph, gradients). */
  backdrop?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        'relative isolate mx-[calc(50%-50vw)] overflow-hidden',
        tones[tone],
        className,
      )}
    >
      {backdrop}
      <div className={cn(containerClass, 'relative', innerClassName)}>
        {children}
      </div>
    </section>
  );
}
