'use client';

import { useEffect, useRef } from 'react';

import {
  ChevronRight,
  LogIn,
  LogOut,
  Settings,
  ShieldEllipsis,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/components/ui/cn';
import { IconTile } from '@/components/ui/icon-tile';
import { Logo } from '@/components/ui/logo';
import { useSession } from '@/lib/session/context';
import { ADMIN_HOME } from '@/lib/auth/home-path';

import { LanguageSwitch } from './language-switch';
import {
  officeLinks,
  siteLinks,
  type ShellLink as ShellLinkItem,
} from './navigation';
import { ShellLink } from './shell-link';

function MenuSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6 first:mt-0">
      <h3 className="mb-1 text-xs font-bold tracking-[0.14em] text-muted uppercase">
        {title}
      </h3>
      <ul className="divide-y divide-line">{children}</ul>
    </section>
  );
}

function MenuItem({
  item,
  label,
  soonLabel,
  current,
  onNavigate,
}: {
  item: ShellLinkItem;
  label: string;
  soonLabel: string;
  current: boolean;
  onNavigate: () => void;
}) {
  const content = (
    <>
      <IconTile icon={item.icon} />
      <span className="min-w-0 flex-1 text-lg leading-snug font-medium">
        {label}
      </span>
      {item.soon ? (
        <Badge tone="muted" size="sm">
          {soonLabel}
        </Badge>
      ) : (
        <ChevronRight
          aria-hidden="true"
          size={22}
          strokeWidth={1.75}
          className="text-subtle"
        />
      )}
    </>
  );

  return (
    <li>
      {item.soon ? (
        <span
          aria-disabled="true"
          className="flex min-h-16 items-center gap-4 py-2 text-muted"
        >
          {content}
        </span>
      ) : (
        <ShellLink
          href={item.href}
          onClick={onNavigate}
          aria-current={current ? 'page' : undefined}
          className={cn(
            'flex min-h-16 items-center gap-4 rounded-xl py-2 text-ink transition-colors hover:text-primary',
            current && 'text-primary',
          )}
        >
          {content}
        </ShellLink>
      )}
    </li>
  );
}

/** Slide-in menu from the left (САЙТ / ЛИЧНЫЙ КАБИНЕТ / ДОПОЛНИТЕЛЬНО). */
export function MenuDrawer({
  open,
  onClose,
  pathname,
  isStaff,
  isLoggingOut,
  onLogout,
}: {
  open: boolean;
  onClose: () => void;
  pathname: string;
  isStaff: boolean;
  isLoggingOut: boolean;
  onLogout: () => void;
}) {
  const { t } = useTranslation();
  const { user, locale, telegram } = useSession();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;

    if (!element) {
      return;
    }

    if (open && !element.open) {
      element.showModal();
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  // Close after every navigation.
  const shownPath = useRef(pathname);
  useEffect(() => {
    if (shownPath.current !== pathname) {
      shownPath.current = pathname;
      onClose();
    }
  }, [pathname, onClose]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="shell-menu-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) {
          onClose();
        }
      }}
      className={cn(
        'fixed inset-y-0 left-0 m-0 h-dvh max-h-dvh w-[min(92vw,26rem)] max-w-none overflow-y-auto overscroll-contain bg-white p-0 text-ink',
        'backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]',
        'transition-[translate,overlay,display] transition-discrete duration-200 ease-out',
        '-translate-x-full open:translate-x-0 starting:open:-translate-x-full',
        'motion-reduce:transition-none',
      )}
    >
      <div className="flex min-h-full flex-col px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-7">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 inline-flex size-12 items-center justify-center rounded-xl text-default-600 hover:bg-lavender-soft hover:text-primary"
          >
            <X aria-hidden="true" size={28} strokeWidth={1.75} />
            <span className="sr-only">{t('shell.closeMenu')}</span>
          </button>
        </div>

        <h2
          id="shell-menu-title"
          className="mt-5 mb-4 text-[2rem] font-extrabold tracking-tight"
        >
          {t('shell.menu')}
        </h2>

        <nav aria-labelledby="shell-menu-title" className="flex-1">
          {!telegram && (
          <MenuSection title={t('shell.sections.site')}>
            {siteLinks(locale).map((item) => (
              <MenuItem
                key={item.id}
                item={item}
                label={t(`shell.${item.labelKey}`)}
                soonLabel={t('shell.soon')}
                current={pathname === item.href}
                onNavigate={onClose}
              />
            ))}
          </MenuSection>
          )}

          {isStaff ? (
            <MenuSection title={t('shell.sections.office')}>
              <MenuItem
                item={{
                  id: 'admin',
                  labelKey: 'admin',
                  // Managers administer only MITI.
                  href:
                    user?.role === 'manager'
                      ? '/office/admin/miti/learning'
                      : ADMIN_HOME,
                  icon: ShieldEllipsis,
                }}
                label={t('admin.shell.title')}
                soonLabel={t('shell.soon')}
                current={pathname.startsWith('/office/admin')}
                onNavigate={onClose}
              />
              <MenuItem
                item={{
                  id: 'settings',
                  labelKey: 'settings',
                  href: '/office/settings',
                  icon: Settings,
                }}
                label={t('admin.shell.nav.settings')}
                soonLabel={t('shell.soon')}
                current={pathname.startsWith('/office/settings')}
                onNavigate={onClose}
              />
            </MenuSection>
          ) : (
            <MenuSection title={t('shell.sections.office')}>
              {officeLinks.map((item) => (
                <MenuItem
                  key={item.id}
                  item={item}
                  label={t(`shell.${item.labelKey}`)}
                  soonLabel={t('shell.soon')}
                  current={pathname.startsWith(item.href)}
                  onNavigate={onClose}
                />
              ))}
            </MenuSection>
          )}

          <MenuSection title={t('shell.sections.extra')}>
            <li className="flex min-h-16 flex-wrap items-center justify-between gap-3 py-2">
              <span className="text-lg font-medium">{t('shell.language')}</span>
              <LanguageSwitch />
            </li>
            <li>
              {user ? (
                <button
                  type="button"
                  onClick={onLogout}
                  disabled={isLoggingOut}
                  className="flex min-h-16 w-full items-center gap-4 py-2 text-left text-ink hover:text-primary disabled:opacity-60"
                >
                  <IconTile icon={LogOut} />
                  <span className="flex-1 text-lg font-medium">
                    {t(isLoggingOut ? 'shell.signingOut' : 'shell.signOut')}
                  </span>
                </button>
              ) : (
                <ShellLink
                  href="/login"
                  onClick={onClose}
                  className="flex min-h-16 items-center gap-4 py-2 text-ink hover:text-primary"
                >
                  <IconTile icon={LogIn} />
                  <span className="flex-1 text-lg font-medium">
                    {t('shell.signIn')}
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    size={22}
                    strokeWidth={1.75}
                    className="text-subtle"
                  />
                </ShellLink>
              )}
            </li>
          </MenuSection>
        </nav>
      </div>
    </dialog>
  );
}
