import type { ReactNode } from 'react';

import { BackLink } from '@/components/ui/typography';

/**
 * Shop page heading as in the mockups: optional «‹ Назад» row, then the title
 * with an optional control (region) aligned right. The cart lives in the
 * bottom tab bar on mobile and in the site header on desktop.
 */
export function ShopTitle({
  children,
  back,
  subtitle,
  aside,
}: {
  children: ReactNode;
  back?: { href: string; label: string };
  subtitle?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="mb-5 sm:mb-7">
      {back && (
        <BackLink href={back.href} className="mb-0">
          {back.label}
        </BackLink>
      )}
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <div className="min-w-[min(100%,14rem)] flex-1">
          <h1 className="text-[2rem] leading-[1.08] font-extrabold tracking-[-0.02em] break-words text-ink sm:text-[2.5rem] lg:text-5xl">
            {children}
          </h1>
          {subtitle && (
            <p className="mt-2 text-base text-muted sm:text-lg">{subtitle}</p>
          )}
        </div>
        {aside && <div className="ml-auto">{aside}</div>}
      </div>
    </header>
  );
}
