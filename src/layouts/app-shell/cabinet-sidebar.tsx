'use client';

import { LogOut, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/components/ui/cn';
import { useSession } from '@/lib/session/context';

import {
  officeLinks,
  shellTabs,
  type ShellLink as ShellLinkItem,
} from './navigation';
import { ShellLink } from './shell-link';

function SidebarItem({
  item,
  label,
  active,
  soonLabel,
}: {
  item: ShellLinkItem;
  label: string;
  active: boolean;
  soonLabel: string;
}) {
  const Icon = item.icon;
  const content = (
    <>
      <Icon
        aria-hidden="true"
        size={22}
        strokeWidth={1.75}
        className="shrink-0"
      />
      <span className="min-w-0 flex-1 py-1 leading-snug">{label}</span>
      {item.soon && (
        <Badge tone="muted" size="sm">
          {soonLabel}
        </Badge>
      )}
    </>
  );

  const base =
    'flex min-h-12 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors';

  if (item.soon) {
    return (
      <li>
        <span aria-disabled="true" className={cn(base, 'text-subtle')}>
          {content}
        </span>
      </li>
    );
  }

  return (
    <li>
      <ShellLink
        href={item.href}
        aria-current={active ? 'page' : undefined}
        className={cn(
          base,
          active
            ? 'bg-lavender text-primary-deep'
            : 'text-default-700 hover:bg-lavender-soft hover:text-primary',
        )}
      >
        {content}
      </ShellLink>
    </li>
  );
}

/**
 * Desktop navigation of the partner cabinet (≥1024px). Replaces the mobile
 * tab bar and burger with one persistent list of every cabinet section.
 */
export function CabinetSidebar({
  pathname,
  isLoggingOut,
  onLogout,
}: {
  pathname: string;
  isLoggingOut: boolean;
  onLogout: () => void;
}) {
  const { t } = useTranslation();
  const { user, locale } = useSession();

  if (!user) {
    return null;
  }

  const [payouts, balance, shop, tree] = shellTabs(locale);
  const [status, verification, orders, withdrawals, partners] = officeLinks;
  const settings: ShellLinkItem = {
    id: 'settings',
    labelKey: 'tabs.settings',
    href: '/office/settings',
    icon: Settings,
  };

  const items: Array<{ item: ShellLinkItem; active: boolean }> = [
    { item: payouts, active: payouts.isActive(pathname) },
    { item: balance, active: balance.isActive(pathname) },
    { item: shop, active: shop.isActive(pathname) },
    { item: tree, active: tree.isActive(pathname) },
    ...[status, partners, orders, verification, withdrawals].map((item) => ({
      item,
      active: pathname.startsWith(item.href),
    })),
    { item: settings, active: pathname.startsWith(settings.href) },
  ];

  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`;

  return (
    <aside className="sticky top-24 hidden w-64 shrink-0 self-start lg:block">
      <div className="rounded-card border border-line bg-white p-3 shadow-card">
        <div className="mb-2 flex items-center gap-3 border-b border-line px-2 pt-1 pb-4">
          <span
            aria-hidden="true"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-lavender text-[15px] font-bold text-primary-deep uppercase"
          >
            {initials}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-bold text-ink">
              {user.firstName} {user.lastName}
            </span>
            {user.publicId && (
              <span className="block text-sm text-muted">
                ID {user.publicId}
              </span>
            )}
          </span>
        </div>

        <nav aria-label={t('shell.profile')}>
          <ul className="space-y-0.5">
            {items.map(({ item, active }) => (
              <SidebarItem
                key={item.id}
                item={item}
                label={t(`shell.${item.labelKey}`)}
                active={active}
                soonLabel={t('shell.soon')}
              />
            ))}
          </ul>
        </nav>

        <div className="mt-2 border-t border-line pt-2">
          <button
            type="button"
            onClick={onLogout}
            disabled={isLoggingOut}
            className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-medium text-default-700 transition-colors hover:bg-lavender-soft hover:text-primary disabled:opacity-60"
          >
            <LogOut aria-hidden="true" size={22} strokeWidth={1.75} />
            {t(isLoggingOut ? 'shell.signingOut' : 'shell.signOut')}
          </button>
        </div>
      </div>
    </aside>
  );
}
