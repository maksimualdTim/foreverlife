'use client';

import { useState, useTransition } from 'react';

import { Dropdown, Label } from '@heroui/react';
import { ChevronDown, Globe } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';
import type { Locale } from '@/i18n/config';
import { api } from '@/lib/api/client';
import { useSession } from '@/lib/session/context';

import { swapLocale } from './navigation';

const languages: Array<{ value: Locale; label: string; title: string }> = [
  { value: 'ru', label: 'RU', title: 'Русский' },
  { value: 'uz', label: 'UZ', title: 'O‘zbekcha' },
  { value: 'kk', label: 'KZ', title: 'Қазақша' },
];

/**
 * RU / UZ / KZ dropdown. Localized URLs switch their prefix (the choice is
 * then remembered); other pages save it (POST /locale) and render again.
 */
export function LanguageSwitch({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const { t } = useTranslation();
  const { locale: current } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isNavigating, startTransition] = useTransition();

  const active =
    languages.find((language) => language.value === current) ?? languages[0];

  const change = (locale: Locale) => {
    if (locale === current) {
      return;
    }

    const localized = swapLocale(
      `${pathname}${window.location.search}${window.location.hash}`,
      locale,
    );

    if (localized !== null) {
      startTransition(() => router.push(localized, { scroll: false }));

      return;
    }

    setIsSaving(true);
    api
      .post('locale', { locale })
      .then(() => startTransition(() => router.refresh()))
      .catch(() => undefined)
      .finally(() => setIsSaving(false));
  };

  return (
    <Dropdown isOpen={open} onOpenChange={setOpen}>
      <Dropdown.Trigger
        isDisabled={isSaving || isNavigating}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border border-line bg-white font-bold text-ink transition-colors disabled:opacity-60',
          size === 'sm'
            ? 'min-h-9 pr-2 pl-2.5 text-[13px]'
            : 'min-h-11 pr-3 pl-3.5 text-[15px]',
          open ? 'bg-lavender' : 'hover:bg-lavender-soft',
        )}
      >
        <Globe
          aria-hidden="true"
          size={size === 'sm' ? 16 : 18}
          strokeWidth={1.75}
          className="text-muted"
        />
        <span title={active.title}>{active.label}</span>
        <span className="sr-only">, {t('shell.chooseLanguage')}</span>
        <ChevronDown
          aria-hidden="true"
          size={size === 'sm' ? 15 : 17}
          strokeWidth={1.75}
          className={cn(
            'shrink-0 text-muted transition-transform',
            open && 'rotate-180',
          )}
        />
      </Dropdown.Trigger>

      <Dropdown.Popover
        placement="bottom end"
        className="min-w-44 rounded-card border border-line bg-white p-1.5 shadow-float"
      >
        <Dropdown.Menu
          aria-label={t('shell.chooseLanguage')}
          selectionMode="single"
          selectedKeys={[current]}
          onAction={(key) => change(key as Locale)}
        >
          {languages.map((language) => (
            <Dropdown.Item
              key={language.value}
              id={language.value}
              textValue={language.title}
            >
              <span className="w-6 text-[13px] font-bold text-muted">
                {language.label}
              </span>
              <Label>{language.title}</Label>
              <Dropdown.ItemIndicator />
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
