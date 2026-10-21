import 'server-only';

import type { TFunction } from 'i18next';

import { createI18n } from '@/i18n';
import type { Locale } from '@/i18n/config';

const instances = new Map<Locale, TFunction>();

/** Translations for metadata and server-rendered text in one language. */
export function serverT(locale: Locale): TFunction {
  let t = instances.get(locale);

  if (t === undefined) {
    t = createI18n(locale).t;
    instances.set(locale, t);
  }

  return t;
}

/** «Title — Forever Life», as page titles always read. */
export function pageTitle(title: string): string {
  return title.includes('Forever Life') ? title : `${title} — Forever Life`;
}
