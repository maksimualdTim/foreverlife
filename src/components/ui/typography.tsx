import type { ReactNode } from 'react';

import Link from '@/components/link';
import { ChevronLeft } from 'lucide-react';

import { cn } from './cn';

/** Page heading (one per page). */
export function PageTitle({
  children,
  subtitle,
  actions,
  className,
}: {
  children: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 sm:mb-7',
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="text-[2rem] leading-[1.08] font-extrabold tracking-tight text-ink sm:text-[2.5rem] lg:text-5xl">
          {children}
        </h1>
        {subtitle && (
          <p className="mt-2 text-base text-muted sm:text-lg">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-3">{actions}</div>
      )}
    </div>
  );
}

export function SectionTitle({
  children,
  as: Component = 'h2',
  subtitle,
  actions,
  className,
  id,
}: {
  children: ReactNode;
  as?: 'h2' | 'h3';
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <div
      className={cn(
        'mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2',
        className,
      )}
    >
      <div className="min-w-0">
        <Component
          id={id}
          className="text-2xl leading-tight font-extrabold tracking-tight text-ink sm:text-[1.75rem]"
        >
          {children}
        </Component>
        {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

/** «‹ Назад в магазин» */
export function BackLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        '-ml-1 mb-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg pr-2 text-[15px] font-medium text-primary hover:text-primary-hover',
        className,
      )}
    >
      <ChevronLeft size={20} strokeWidth={2} aria-hidden="true" />
      {children}
    </Link>
  );
}
