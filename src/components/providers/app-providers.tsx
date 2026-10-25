'use client';

import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { I18nextProvider } from 'react-i18next';

import { TelegramBridge } from '@/features/telegram/telegram-bridge';
import { createI18n, setActiveI18n } from '@/i18n';
import { isLocale, type Locale } from '@/i18n/config';
import { SessionProvider } from '@/lib/session/context';
import type { SessionData } from '@/lib/session/types';

const LOCALE_PREFIX = /^\/(ru|uz|kk)(?=\/|$)/;

/**
 * Client context of every page: the visitor's session and the translations
 * of the page language. The root layout (and so `session`) is rendered again
 * on refreshes; between them the language follows localized URLs, the way
 * the server picks it for the page content.
 */
export function AppProviders({
  session,
  children,
}: {
  session: SessionData;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const match = LOCALE_PREFIX.exec(pathname)?.[1];
  const pathLocale: Locale | null = isLocale(match) ? match : null;

  const [locale, setLocale] = useState<Locale>(pathLocale ?? session.locale);
  const [seenPathLocale, setSeenPathLocale] = useState(pathLocale);
  const [seenSessionLocale, setSeenSessionLocale] = useState(session.locale);

  if (pathLocale !== seenPathLocale) {
    setSeenPathLocale(pathLocale);
    if (pathLocale !== null) setLocale(pathLocale);
  }

  if (session.locale !== seenSessionLocale) {
    setSeenSessionLocale(session.locale);
    setLocale(pathLocale ?? session.locale);
  }

  const i18n = useMemo(() => createI18n(locale), [locale]);

  if (typeof window !== 'undefined') {
    setActiveI18n(i18n);
  }

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(() => ({ ...session, locale }), [session, locale]);

  return (
    <I18nextProvider i18n={i18n}>
      <SessionProvider value={value}>
        {session.telegram && <TelegramBridge />}
        {children}
      </SessionProvider>
    </I18nextProvider>
  );
}
