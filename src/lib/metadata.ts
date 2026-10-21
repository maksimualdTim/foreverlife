import 'server-only';

import type { Metadata } from 'next';

import { getSession } from '@/lib/api/server';
import { pageTitle, serverT } from '@/lib/i18n/server';

/** Metadata of a private page: translated title, never indexed. */
export async function privateMetadata(
  titleKey: string,
  options: Record<string, unknown> = {},
): Promise<Metadata> {
  const { locale } = await getSession();
  const t = serverT(locale);

  return {
    title: { absolute: pageTitle(String(t(titleKey, options))) },
    robots: { index: false, follow: false },
  };
}
