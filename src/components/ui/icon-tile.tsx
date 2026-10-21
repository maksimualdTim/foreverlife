import type { LucideIcon } from 'lucide-react';

import { cn } from './cn';

/** Icon in a soft lavender square (меню, статистика баланса). */
export function IconTile({
  icon: Icon,
  size = 'md',
  tone = 'lavender',
  className,
}: {
  icon: LucideIcon;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'lavender' | 'primary' | 'white';
  className?: string;
}) {
  const box = {
    sm: 'size-10 rounded-[0.75rem]',
    md: 'size-12 rounded-[0.875rem]',
    lg: 'size-14 rounded-[1rem]',
  }[size];
  const icon = { sm: 20, md: 24, lg: 26 }[size];
  const color = {
    lavender: 'bg-lavender text-primary',
    primary: 'bg-primary text-white',
    white: 'bg-white text-primary',
  }[tone];

  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center',
        box,
        color,
        className,
      )}
    >
      <Icon size={icon} strokeWidth={1.75} />
    </span>
  );
}
