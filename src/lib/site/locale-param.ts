import 'server-only';

import { notFound } from 'next/navigation';

import { isLocale, type Locale } from '@/i18n/config';

/** The {locale} URL segment: ru, uz or kk; anything else is not a page. */
export async function localeParam(
  params: Promise<{ locale: string }>,
): Promise<Locale> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  return locale;
}
