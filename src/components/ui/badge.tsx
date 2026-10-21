import type { ReactNode } from 'react';

import { cn } from './cn';

export type BadgeTone = 'lavender' | 'gold' | 'muted' | 'success' | 'danger';

const tones: Record<BadgeTone, string> = {
  lavender: 'bg-lavender text-primary-deep',
  gold: 'bg-gold-soft text-[#8a5a0b]',
  muted: 'bg-lavender-soft text-muted',
  success: 'bg-emerald-50 text-emerald-800',
  danger: 'bg-red-50 text-red-700',
};

export function Badge({
  children,
  tone = 'lavender',
  size = 'md',
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-1 rounded-full font-bold whitespace-nowrap',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-[15px]',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
