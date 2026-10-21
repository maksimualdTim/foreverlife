import 'server-only';

import type { NextRequest } from 'next/server';

import { isLocale, type Locale } from '@/i18n/config';
import { callLaravel } from '@/lib/api/laravel';
import { readCredentials } from '@/lib/api/session-cookies';

/** The visitor's remembered language: the language cookie, then the account's. */
export async function preferredLocale(request: NextRequest): Promise<Locale> {
  const credentials = readCredentials(request.cookies);

  if (credentials.locale !== null) {
    return credentials.locale;
  }

  if (credentials.accessToken !== null) {
    const response = await callLaravel('/session', {
      accessToken: credentials.accessToken,
    }).catch(() => null);
    const session = (await response?.json().catch(() => null)) as {
      user?: { locale?: string } | null;
    } | null;

    if (isLocale(session?.user?.locale)) {
      return session.user.locale;
    }
  }

  return 'ru';
}

/** Query parameters the old catalogue URLs carried over (q, type, page; product_type → type). */
export function catalogQuery(search: URLSearchParams): URLSearchParams {
  const query = new URLSearchParams();

  for (const key of ['q', 'type', 'page']) {
    const value = search.get(key);

    if (value !== null && value !== '') query.set(key, value);
  }

  const productType = search.get('product_type');

  if (
    !query.has('type') &&
    (productType === 'perfumery' || productType === 'cosmetics')
  ) {
    query.set('type', productType);
  }

  return query;
}

export function withQuery(path: string, query: URLSearchParams): string {
  const search = query.toString();

  return search === '' ? path : `${path}?${search}`;
}

export const PRIVATE_REDIRECT_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  Vary: 'Cookie',
};
