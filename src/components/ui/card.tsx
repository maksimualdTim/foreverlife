import type { HTMLAttributes } from 'react';

import { cn } from './cn';

export type CardTone = 'default' | 'lavender' | 'plum';

const tones: Record<CardTone, string> = {
  default: 'border border-line bg-surface',
  lavender: 'border border-line-strong/60 bg-lavender',
  plum: 'bg-gradient-to-br from-plum to-plum-light text-white',
};

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  tone = 'default',
  padding = 'md',
  as: Component = 'div',
  className,
  ...props
}: HTMLAttributes<HTMLElement> & {
  tone?: CardTone;
  padding?: keyof typeof paddings;
  as?: 'div' | 'section' | 'article' | 'aside' | 'li';
}) {
  return (
    <Component
      className={cn('rounded-card', tones[tone], paddings[padding], className)}
      {...props}
    />
  );
}
