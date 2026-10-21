import type { ReactNode } from 'react';

import { localeParam } from '@/lib/site/locale-param';

/** Localized public pages: /ru, /uz and /kk. */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  await localeParam(params);

  return children;
}
