import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

import type { ShellTab } from './navigation';
import { ShellLink } from './shell-link';

/** Mobile tab bar: Выплаты · Баланс · Магазин · Дерево · Настройки. */
export function BottomNav({
  tabs,
  pathname,
}: {
  tabs: ShellTab[];
  pathname: string;
}) {
  const { t } = useTranslation();

  return (
    <nav
      aria-label={t('shell.mainNavigation')}
      className="fixed inset-x-0 bottom-0 z-40 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <ul className="mx-auto grid h-[4.5rem] max-w-xl grid-cols-5 rounded-[1.375rem] border border-line bg-white/95 shadow-float backdrop-blur">
        {tabs.map((tab) => {
          const active = tab.isActive(pathname);
          const Icon = tab.icon;

          return (
            <li key={tab.id} className="flex">
              <ShellLink
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex flex-1 flex-col items-center justify-center gap-1 rounded-[1.375rem] text-[0.8125rem] leading-none font-medium transition-colors',
                  active
                    ? 'text-primary'
                    : 'text-default-600 hover:text-primary',
                )}
              >
                <Icon aria-hidden="true" size={26} strokeWidth={1.6} />
                <span className="max-w-full truncate px-0.5">
                  {t(`shell.${tab.labelKey}`)}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute bottom-1.5 h-[3px] w-10 rounded-full bg-primary transition-opacity',
                    active ? 'opacity-100' : 'opacity-0',
                  )}
                />
              </ShellLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
