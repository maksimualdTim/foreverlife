import type { ReactNode } from 'react';

import { BackLink } from '@/components/ui/typography';
import { CartLink } from '@/layouts/app-shell/site-header';

/**
 * Shop page heading as in the mockups: optional «‹ Назад» row with the cart
 * on the right (the cart sits next to the title when there is no back link),
 * then the title with an optional control (region) aligned right.
 * Desktop has the cart in the site header.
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
        <div className="flex items-center justify-between gap-3">
          <BackLink href={back.href} className="mb-0">
            {back.label}
          </BackLink>
          <CartLink className="-mr-2 lg:hidden" />
        </div>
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
        {!back && <CartLink className="-mr-2 self-start lg:hidden" />}
        {aside && <div className="ml-auto">{aside}</div>}
      </div>
    </header>
  );
}
