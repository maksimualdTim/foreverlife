import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/components/ui/cn';

/**
 * Admin page heading: one h1, an optional one-line description and the
 * page actions on the right.
 */
export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 lg:mb-8">
      <div className="min-w-0">
        <h1 className="text-[1.75rem] leading-tight font-extrabold tracking-[-0.02em] text-ink sm:text-[2rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-[15px] leading-6 text-muted">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}

const paddings = {
  none: '',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
};

const tones = {
  default: 'border-line bg-white',
  lavender: 'border-line-strong/60 bg-lavender',
};

/** Flat surface for admin content (no shadow); lavender for key figures. */
export function Panel({
  as: Component = 'div',
  padding = 'lg',
  tone = 'default',
  className,
  ...props
}: HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'article' | 'aside';
  padding?: keyof typeof paddings;
  tone?: keyof typeof tones;
}) {
  return (
    <Component
      className={cn(
        'rounded-card border',
        tones[tone],
        paddings[padding],
        className,
      )}
      {...props}
    />
  );
}

/** h2 of a panel with optional actions on the right. */
export function PanelHeader({
  id,
  title,
  description,
  actions,
  className,
}: {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-2',
        className,
      )}
    >
      <div className="min-w-0">
        <h2 id={id} className="text-lg leading-snug font-bold text-ink">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm leading-5 text-muted">{description}</p>
        )}
      </div>
      {actions}
    </div>
  );
}
