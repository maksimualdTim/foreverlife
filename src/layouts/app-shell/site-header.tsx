'use client';

import { lazy, Suspense, useEffect, useState } from 'react';

import { Menu, ShoppingCart, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { buttonClass } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { Logo } from '@/components/ui/logo';
import { adminHome, homePath } from '@/lib/auth/home-path';
import { useSession } from '@/lib/session/context';

import { LanguageSwitch } from './language-switch';
import { siteLinks } from './navigation';
import { ShellLink } from './shell-link';

const NotificationBell = lazy(() =>
  import('@/features/notifications/components/notification-bell').then(
    (module) => ({
      default: module.NotificationBell,
    }),
  ),
);

/** Loads the bell only in the browser so public pages stay light. */
function DeferredNotificationBell() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return mounted ? (
    <Suspense fallback={<span className="size-10" />}>
      <NotificationBell />
    </Suspense>
  ) : (
    <span className="size-10" />
  );
}

export function CartLink({ className }: { className?: string }) {
  const { t } = useTranslation();
  const { cartCount, locale } = useSession();

  return (
    <ShellLink
      href={`/${locale}/cart`}
      className={cn(
        'relative inline-flex size-11 items-center justify-center rounded-xl text-default-700 hover:bg-lavender-soft hover:text-primary',
        className,
      )}
    >
      <ShoppingCart aria-hidden="true" size={26} strokeWidth={1.6} />
      <span className="sr-only">
        {cartCount > 0
          ? t('shell.cartWithCount', { count: cartCount })
          : t('shell.cart')}
      </span>
      {cartCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-primary-vivid px-1 text-[11px] leading-5 font-bold text-white"
        >
          {cartCount > 99 ? '99+' : cartCount}
        </span>
      )}
    </ShellLink>
  );
}

/**
 * Mobile (as in the mockups): burger left · logo centre · language right.
 * Desktop: logo left · site navigation · cart, notifications, language and
 * the cabinet entry on the right; the burger stays only below 1280px where
 * the site links do not fit.
 */
export function SiteHeader({
  pathname,
  menuOpen,
  onOpenMenu,
}: {
  pathname: string;
  menuOpen: boolean;
  onOpenMenu: () => void;
}) {
  const { t } = useTranslation();
  const { user, locale, telegram } = useSession();
  // Inside Telegram the logo leads to the cabinet, never to the website.
  const home = telegram ? '/office' : `/${locale}`;

  return (
    <header className="border-b border-line/70 bg-canvas/90 backdrop-blur supports-[backdrop-filter]:bg-canvas/75 lg:bg-white/90">
      <div className="mx-auto grid h-16 max-w-[1320px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 sm:h-[4.5rem] sm:px-6 lg:flex lg:h-20 lg:gap-6 lg:px-8">
        <div className="flex items-center gap-1 xl:hidden">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            className="inline-flex size-11 items-center justify-center rounded-xl text-default-700 hover:bg-lavender-soft hover:text-primary"
          >
            <Menu aria-hidden="true" size={28} strokeWidth={1.6} />
            <span className="sr-only">{t('shell.openMenu')}</span>
          </button>
          {user && (
            <span className="lg:hidden">
              <DeferredNotificationBell />
            </span>
          )}
        </div>

        <ShellLink
          href={home}
          className="shrink-0 justify-self-center rounded-lg"
          aria-label={t('shell.home')}
        >
          <Logo className="h-9 sm:h-10 lg:h-11" />
        </ShellLink>

        <nav
          aria-label={t('shell.sections.site')}
          className={cn(
            'hidden flex-1 justify-center',
            // The Telegram Mini App shows only the cabinet.
            !telegram && 'xl:flex',
          )}
        >
          <ul className="flex items-center gap-1">
            {siteLinks(locale).map((link) => {
              const active =
                link.href === home
                  ? pathname === home
                  : pathname.startsWith(link.href);

              return (
                <li key={link.id}>
                  <ShellLink
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative inline-flex h-11 items-center rounded-xl px-3 text-[15px] font-medium whitespace-nowrap transition-colors',
                      'after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:rounded-full after:bg-primary after:transition-opacity',
                      active
                        ? 'text-primary after:opacity-100'
                        : 'text-default-700 after:opacity-0 hover:text-primary',
                    )}
                  >
                    {t(`shell.${link.labelKey}`)}
                  </ShellLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-1.5 lg:ml-auto xl:ml-0">
          <div className="hidden items-center gap-1 lg:flex">
            <CartLink />
            {user && <DeferredNotificationBell />}
          </div>
          <LanguageSwitch size="sm" />
          <div className="hidden pl-1 lg:block">
            {user ? (
              <ShellLink
                href={homePath(user.role)}
                className={buttonClass({
                  variant: 'secondary',
                  size: 'sm',
                  className: 'whitespace-nowrap px-3 2xl:px-4',
                })}
              >
                <UserRound aria-hidden="true" size={18} strokeWidth={1.75} />
                {/* Icon-only until there is room next to the site links. */}
                <span className="sr-only 2xl:not-sr-only">
                  {t(
                    adminHome(user.role) !== null
                      ? 'admin.shell.title'
                      : 'shell.profile',
                  )}
                </span>
              </ShellLink>
            ) : (
              <ShellLink href="/login" className={buttonClass({ size: 'sm' })}>
                {t('shell.signIn')}
              </ShellLink>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
