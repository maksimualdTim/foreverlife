'use client';

import { useEffect, useState, type Key } from 'react';

import { Dropdown, Label, Separator } from '@heroui/react';
import { useRouter } from 'next/navigation';

import { useSession } from '@/lib/session/context';
import {
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  Settings,
  UserRound,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';
import { Logo } from '@/components/ui/logo';
import { NotificationBell } from '@/features/notifications/components/notification-bell';
import type { CurrentUser } from '@/features/office/types';
import { LanguageSwitch } from '@/layouts/app-shell/language-switch';
import { ShellLink } from '@/layouts/app-shell/shell-link';
import { ADMIN_HOME } from '@/lib/auth/home-path';

/**
 * The bell sits next to the burger on mobile and next to the user menu on
 * desktop. It is mounted once, in the browser, in the slot that is visible
 * (it loads notifications on mount).
 */
function useIsDesktop(): boolean | null {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(query.matches);

    update();
    query.addEventListener('change', update);

    return () => query.removeEventListener('change', update);
  }, []);

  return isDesktop;
}

function BellSlot({ visible }: { visible: boolean }) {
  return visible ? <NotificationBell /> : <span className="size-10" />;
}

export function initials(user: CurrentUser): string {
  return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
}

export function UserAvatar({
  user,
  className,
}: {
  user: CurrentUser;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-lavender text-[15px] font-extrabold text-primary-deep',
        className,
      )}
    >
      {initials(user) || <UserRound size={20} strokeWidth={1.75} />}
    </span>
  );
}

function UserMenu({
  user,
  isLoggingOut,
  onLogout,
}: {
  user: CurrentUser;
  isLoggingOut: boolean;
  onLogout: () => void;
}) {
  const { t } = useTranslation();
  const { locale } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleAction = (key: Key) => {
    switch (key) {
      case 'office':
        router.push('/office');
        break;
      case 'site':
        router.push(`/${locale}`);
        break;
      case 'settings':
        router.push('/office/settings');
        break;
      case 'logout':
        onLogout();
        break;
    }
  };

  return (
    <Dropdown isOpen={open} onOpenChange={setOpen}>
      <Dropdown.Trigger
        className={cn(
          'flex h-11 min-w-0 items-center gap-2 rounded-full py-1 pr-3 pl-1 text-ink transition-colors',
          open ? 'bg-lavender' : 'hover:bg-lavender-soft',
        )}
      >
        <UserAvatar user={user} className="size-9 text-sm" />
        <span className="max-w-40 truncate text-[15px] font-bold">
          {user.firstName}
          <span className="sr-only">, {t('admin.shell.userMenu')}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          size={18}
          strokeWidth={1.75}
          className={cn(
            'shrink-0 text-muted transition-transform',
            open && 'rotate-180',
          )}
        />
      </Dropdown.Trigger>

      <Dropdown.Popover
        placement="bottom end"
        className="min-w-72 rounded-card border border-line bg-white p-2 shadow-float"
      >
        <div className="flex items-center gap-3 px-2 py-2">
          <UserAvatar user={user} />
          <div className="min-w-0">
            <p className="truncate font-bold text-ink">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-sm text-muted">
              {user.publicId
                ? t('admin.shell.publicId', { id: user.publicId })
                : null}
              {user.publicId ? ' · ' : ''}
              {t(`admin.roles.${user.role}`)}
            </p>
          </div>
        </div>

        <Separator className="my-1" />

        <Dropdown.Menu
          aria-label={t('admin.shell.userMenu')}
          disabledKeys={isLoggingOut ? ['logout'] : []}
          onAction={handleAction}
        >
          {user.role === 'admin' ? null : (
            <Dropdown.Item
              id="office"
              textValue={t('admin.shell.nav.toOffice')}
            >
              <UserRound aria-hidden="true" size={19} strokeWidth={1.75} />
              <Label>{t('admin.shell.nav.toOffice')}</Label>
            </Dropdown.Item>
          )}
          <Dropdown.Item id="site" textValue={t('admin.shell.nav.toSite')}>
            <Globe aria-hidden="true" size={19} strokeWidth={1.75} />
            <Label>{t('admin.shell.nav.toSite')}</Label>
          </Dropdown.Item>
          <Dropdown.Item
            id="settings"
            textValue={t('admin.shell.nav.settings')}
          >
            <Settings aria-hidden="true" size={19} strokeWidth={1.75} />
            <Label>{t('admin.shell.nav.settings')}</Label>
          </Dropdown.Item>
          <Dropdown.Item
            id="logout"
            textValue={t('admin.shell.signOut')}
            variant="danger"
          >
            <LogOut aria-hidden="true" size={19} strokeWidth={1.75} />
            <Label>
              {t(
                isLoggingOut ? 'admin.shell.signingOut' : 'admin.shell.signOut',
              )}
            </Label>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}

/** Burger left · logo centre · language right (mobile); tools on desktop. */
export function AdminHeader({
  user,
  menuOpen,
  onOpenMenu,
  isLoggingOut,
  onLogout,
}: {
  user: CurrentUser;
  menuOpen: boolean;
  onOpenMenu: () => void;
  isLoggingOut: boolean;
  onLogout: () => void;
}) {
  const { t } = useTranslation();
  const isDesktop = useIsDesktop();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur supports-[backdrop-filter]:bg-canvas/75">
      <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 sm:h-[4.5rem] sm:px-6 lg:flex lg:justify-end lg:px-8">
        <div className="flex items-center gap-1 lg:hidden">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            className="inline-flex size-11 items-center justify-center rounded-xl text-ink hover:bg-lavender-soft hover:text-primary"
          >
            <Menu aria-hidden="true" size={28} strokeWidth={1.6} />
            <span className="sr-only">{t('admin.shell.openMenu')}</span>
          </button>
          <BellSlot visible={isDesktop === false} />
        </div>

        <ShellLink
          href={ADMIN_HOME}
          aria-label={t('admin.shell.home')}
          className="justify-self-center rounded-lg lg:hidden"
        >
          <Logo className="h-9 sm:h-10" />
        </ShellLink>

        <div className="flex items-center justify-end gap-2">
          <LanguageSwitch size="sm" />
          <div className="hidden items-center gap-2 lg:flex">
            <BellSlot visible={isDesktop === true} />
            <UserMenu
              user={user}
              isLoggingOut={isLoggingOut}
              onLogout={onLogout}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
