import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/components/ui/cn';
import { Logo } from '@/components/ui/logo';
import { ShellLink } from '@/layouts/app-shell/shell-link';
import { ADMIN_HOME } from '@/lib/auth/home-path';

import {
  isAdminNavItemActive,
  type AdminNavItem,
  type AdminNavSection,
} from './navigation';

function SidebarItem({
  item,
  pathname,
}: {
  item: AdminNavItem;
  pathname: string;
}) {
  const { t } = useTranslation();
  const Icon = item.icon;
  const label = t(`admin.shell.nav.${item.labelKey}`);

  if (item.soon) {
    return (
      <li>
        <span
          aria-disabled="true"
          className="flex min-h-11 items-center gap-3 rounded-control px-3 text-[15px] font-medium text-muted"
        >
          <Icon aria-hidden="true" size={20} strokeWidth={1.75} />
          <span className="min-w-0 flex-1 truncate">{label}</span>
          <Badge tone="muted" size="sm">
            {t('admin.shell.soon')}
          </Badge>
        </span>
      </li>
    );
  }

  const active = isAdminNavItemActive(item, pathname);

  return (
    <li>
      <ShellLink
        href={item.href}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'flex min-h-11 items-center gap-3 rounded-control px-3 text-[15px] font-semibold transition-colors',
          active
            ? 'bg-lavender text-primary'
            : 'text-ink hover:bg-lavender-soft hover:text-primary',
        )}
      >
        <Icon aria-hidden="true" size={20} strokeWidth={1.75} />
        <span className="min-w-0 flex-1 truncate">{label}</span>
      </ShellLink>
    </li>
  );
}

/** Desktop navigation column (≥1024px). */
export function AdminSidebar({
  sections,
  pathname,
}: {
  sections: AdminNavSection[];
  pathname: string;
}) {
  const { t } = useTranslation();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-line bg-white lg:flex">
      <div className="flex h-[4.5rem] shrink-0 items-center gap-3 px-6">
        <ShellLink
          href={ADMIN_HOME}
          aria-label={t('admin.shell.home')}
          className="rounded-lg"
        >
          <Logo className="h-9 sm:h-9" />
        </ShellLink>
      </div>

      <nav
        aria-label={t('admin.shell.navigation')}
        className="flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-8"
      >
        {sections.map((section) => (
          <section key={section.id} className="mt-6 first:mt-0">
            <h2 className="mb-1 px-3 text-[13px] font-semibold text-muted">
              {t(`admin.shell.sections.${section.labelKey}`)}
            </h2>
            <ul className="flex flex-col gap-0.5">
              {section.items.map((item) => (
                <SidebarItem key={item.id} item={item} pathname={pathname} />
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </aside>
  );
}
