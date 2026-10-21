import type { ReactNode } from 'react';

import { cn } from './cn';

/** Label/value rows separated by hairlines (Кешбек … 500 у.е.). */
export function StatList({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <dl className={cn('divide-y divide-line', className)}>{children}</dl>;
}

export function StatRow({
  label,
  value,
  hint,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <dt className="min-w-0 text-[17px] text-ink/80">
        {label}
        {hint && (
          <span className="mt-0.5 block text-sm text-muted">{hint}</span>
        )}
      </dt>
      <dd className="shrink-0 text-right text-[17px] font-bold text-ink tabular-nums">
        {value}
      </dd>
    </div>
  );
}

/** Two or three figures side by side with dividers (Слева / Справа). */
export function StatColumns({
  items,
  className,
}: {
  items: Array<{ label: ReactNode; value: ReactNode; icon?: ReactNode }>;
  className?: string;
}) {
  return (
    <dl
      className={cn(
        'grid divide-x divide-line',
        items.length === 3 ? 'grid-cols-3' : 'grid-cols-2',
        className,
      )}
    >
      {items.map((item, index) => (
        <div
          key={index}
          className="flex flex-col items-center gap-1.5 px-2 text-center"
        >
          <dt className="flex flex-col items-center gap-1.5 text-[15px] text-muted">
            {item.icon}
            {item.label}
          </dt>
          <dd className="text-2xl font-extrabold text-ink tabular-nums sm:text-[1.75rem]">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
