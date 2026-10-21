import type { ReactNode } from 'react';

import { cn } from '@/components/ui/cn';

import { bodyClass, h2Class } from '../typography';

/** h2 + optional lead paragraph, with an optional link aligned right. */
export function SectionHeading({
  title,
  text,
  id,
  tone = 'light',
  action,
  className,
}: {
  title: ReactNode;
  text?: ReactNode;
  id?: string;
  tone?: 'light' | 'dark';
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10',
        className,
      )}
    >
      <div className="flex max-w-3xl flex-col gap-4">
        <h2 id={id} className={h2Class}>
          {title}
        </h2>
        {text && (
          <p
            className={cn(
              bodyClass,
              tone === 'dark' ? 'text-white/75' : 'text-default-600',
            )}
          >
            {text}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
