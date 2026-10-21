import type { ReactNode } from 'react';

import { cn } from '@/components/ui/cn';

/** The single page heading of an auth screen with its lead paragraph. */
export function AuthHeading({
  children,
  subtitle,
  className,
}: {
  children: ReactNode;
  subtitle?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('mb-8', className)}>
      <h1 className="text-[2.5rem] leading-[1.1] font-extrabold tracking-[-0.02em] text-ink lg:text-5xl">
        {children}
      </h1>
      {subtitle && (
        <p className="mt-3 text-[17px] leading-7 text-muted">{subtitle}</p>
      )}
    </div>
  );
}
