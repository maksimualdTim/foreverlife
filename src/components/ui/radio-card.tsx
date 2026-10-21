import type { InputHTMLAttributes, ReactNode } from 'react';

import { cn } from './cn';

/**
 * Selectable card backed by a native radio input (keyboard and screen-reader
 * friendly). Group several with the same `name` inside a <fieldset>.
 */
export function RadioCard({
  title,
  description,
  icon,
  className,
  ...input
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'title'> & {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <label
      className={cn(
        'group relative flex cursor-pointer items-center gap-4 rounded-card border border-line bg-white p-4 transition-colors sm:p-5',
        'has-[:checked]:border-line-strong has-[:checked]:bg-lavender',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-vivid',
        'has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60',
        className,
      )}
    >
      {icon && (
        <span aria-hidden="true" className="shrink-0 text-primary-deep">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold text-ink">{title}</span>
        {description && (
          <span className="mt-0.5 block text-[15px] text-muted">
            {description}
          </span>
        )}
      </span>
      <input type="radio" className="peer sr-only" {...input} />
      <span
        aria-hidden="true"
        className="relative size-7 shrink-0 rounded-full border-2 border-subtle transition-colors peer-checked:border-primary-vivid after:absolute after:inset-1 after:scale-0 after:rounded-full after:bg-primary-vivid after:transition-transform peer-checked:after:scale-100"
      />
    </label>
  );
}
