import type { HTMLAttributes } from 'react';

import { cn } from '@/components/ui/cn';

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

/**
 * Flat white surface for secondary cabinet content: a hairline border and no
 * shadow (main metrics use the lavender/plum `Card` tones).
 */
export function Panel({
  padding = 'md',
  as: Component = 'div',
  className,
  ...props
}: HTMLAttributes<HTMLElement> & {
  padding?: keyof typeof paddings;
  as?: 'div' | 'section' | 'article' | 'aside' | 'li';
}) {
  return (
    <Component
      className={cn(
        'rounded-card border border-line bg-surface',
        paddings[padding],
        className,
      )}
      {...props}
    />
  );
}
