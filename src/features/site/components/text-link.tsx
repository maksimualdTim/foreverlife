import type { ReactNode } from 'react';

import { cn } from '@/components/ui/cn';
import { ShellLink } from '@/layouts/app-shell/shell-link';

import { toPath } from '../paths';

/** Quiet underlined link («Вся коллекция»). */
export function TextLink({
  href,
  children,
  tone = 'light',
  className,
}: {
  href: string;
  children: ReactNode;
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <ShellLink
      href={toPath(href)}
      className={cn(
        'inline-flex min-h-11 items-center rounded-lg text-base font-bold underline decoration-2 underline-offset-[6px] transition-colors',
        tone === 'dark'
          ? 'text-white decoration-white/30 hover:decoration-white'
          : 'text-primary decoration-primary/25 hover:text-primary-hover hover:decoration-primary',
        className,
      )}
    >
      {children}
    </ShellLink>
  );
}
