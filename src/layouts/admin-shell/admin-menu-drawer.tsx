'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { ChevronRight, LogOut, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/components/ui/cn';
import { IconTile } from '@/components/ui/icon-tile';
import { Logo } from '@/components/ui/logo';
import type { CurrentUser } from '@/features/office/types';
import { LanguageSwitch } from '@/layouts/app-shell/language-switch';
import { ShellLink } from '@/layouts/app-shell/shell-link';

import { UserAvatar } from './admin-header';
import {
  isAdminNavItemActive,
  type AdminNavItem,
  type AdminNavSection,
} from './navigation';

function DrawerSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-6 first:mt-0">
      <h3 className="mb-1 text-sm font-semibold text-muted">{title}</h3>
      <ul className="divide-y divide-line">{children}</ul>
    </section>
  );
}

function DrawerItem({
  item,
  pathname,
  onNavigate,
}: {
  item: AdminNavItem;
  pathname: string;
  onNavigate: () => void;
}) {
  const { t } = useTranslation();
  const label = t(`admin.shell.nav.${item.labelKey}`);
  const current = isAdminNavItemActive(item, pathname);

  const content = (
    <>
      <IconTile icon={item.icon} tone={current ? 'primary' : 'lavender'} />
      <span className="min-w-0 flex-1 text-lg leading-snug font-medium">
        {label}
      </span>
      {item.soon ? (
        <Badge tone="muted" size="sm">
          {t('admin.shell.soon')}
        </Badge>
      ) : (
        <ChevronRight
          aria-hidden="true"
          size={22}
          strokeWidth={1.75}
          className="text-muted"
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
            'flex min-h-16 items-center gap-4 rounded-xl py-2 transition-colors hover:text-primary',
            current ? 'text-primary' : 'text-ink',
          )}
        >
          {content}
        </ShellLink>
      )}
    </li>
  );
}

/** Slide-in admin navigation for screens below 1024px. */
export function AdminMenuDrawer({
  open,
  onClose,
  sections,
  pathname,
  user,
  isLoggingOut,
  onLogout,
}: {
  open: boolean;
  onClose: () => void;
  sections: AdminNavSection[];
  pathname: string;
  user: CurrentUser;
  isLoggingOut: boolean;
  onLogout: () => void;
}) {
  const { t } = useTranslation();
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
      aria-labelledby="admin-menu-title"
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
            className="-mr-2 inline-flex size-12 items-center justify-center rounded-xl text-ink hover:bg-lavender-soft hover:text-primary"
          >
            <X aria-hidden="true" size={28} strokeWidth={1.75} />
            <span className="sr-only">{t('admin.shell.closeMenu')}</span>
          </button>
        </div>

        <h2
          id="admin-menu-title"
          className="mt-5 mb-4 text-[2rem] font-extrabold tracking-tight"
        >
          {t('admin.shell.title')}
        </h2>

        <div className="mb-6 flex items-center gap-3 rounded-card bg-lavender-soft p-4">
          <UserAvatar user={user} className="size-12 bg-white text-base" />
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-[15px] text-muted">
              {user.publicId
                ? `${t('admin.shell.publicId', { id: user.publicId })} · `
                : ''}
              {t(`admin.roles.${user.role}`)}
            </p>
          </div>
        </div>

        <nav aria-labelledby="admin-menu-title" className="flex-1">
          {sections.map((section) => (
            <DrawerSection
              key={section.id}
              title={t(`admin.shell.sections.${section.labelKey}`)}
            >
              {section.items.map((item) => (
                <DrawerItem
                  key={item.id}
                  item={item}
                  pathname={pathname}
                  onNavigate={onClose}
                />
              ))}
            </DrawerSection>
          ))}

          <div className="mt-6 divide-y divide-line border-t border-line">
            <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 py-2">
              <span className="text-lg font-medium">
                {t('admin.shell.language')}
              </span>
              <LanguageSwitch />
            </div>
            <button
              type="button"
              onClick={onLogout}
              disabled={isLoggingOut}
              className="flex min-h-16 w-full items-center gap-4 py-2 text-left text-ink hover:text-primary disabled:opacity-60"
            >
              <IconTile icon={LogOut} />
              <span className="flex-1 text-lg font-medium">
                {t(
                  isLoggingOut
                    ? 'admin.shell.signingOut'
                    : 'admin.shell.signOut',
                )}
              </span>
            </button>
          </div>
        </nav>
      </div>
    </dialog>
  );
}
