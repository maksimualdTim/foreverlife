'use client';

import { useState, useTransition } from 'react';

import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { Segmented } from '@/components/ui/segmented';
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
 * RU · UZ · KZ pill. Localized URLs switch their prefix (the choice is then
 * remembered); other pages save it (POST /locale) and render again.
 */
export function LanguageSwitch({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const { t } = useTranslation();
  const { locale: current } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [isSaving, setIsSaving] = useState(false);
  const [isNavigating, startTransition] = useTransition();

  const change = (locale: Locale) => {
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
    <Segmented
      label={t('shell.chooseLanguage')}
      options={languages}
      value={current}
      onChange={change}
      disabled={isSaving || isNavigating}
      size={size}
    />
  );
}
