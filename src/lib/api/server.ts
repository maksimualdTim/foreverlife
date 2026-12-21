import 'server-only';

import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { forbidden, notFound, redirect } from 'next/navigation';

import { isLocale, type Locale } from '@/i18n/config';
import { ApiError, toApiError } from '@/lib/api/errors';
import { callLaravel, clientIpFrom } from '@/lib/api/laravel';
import { LOCALE_HEADER, PATH_HEADER } from '@/lib/api/request-headers';
import { readCredentials } from '@/lib/api/session-cookies';
import { safeReturnPath } from '@/lib/auth/return-path';
import type { SessionData } from '@/lib/session/types';

/**
 * Laravel reads made while rendering a page on the Next.js server, with the
 * visitor's credentials. Responses are never cached: they are personal.
 */

type ReadOptions = {
  /** Statuses returned to the caller as an ApiError instead of being handled. */
  passThrough?: number[];
  /** Overrides the request language (localized URLs). */
  locale?: Locale;
};

export const requestContext = cache(async () => {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const credentials = readCredentials(cookieStore);
  const headerLocale = headerStore.get(LOCALE_HEADER);

  return {
    ...credentials,
    locale: isLocale(headerLocale) ? headerLocale : credentials.locale,
    path: headerStore.get(PATH_HEADER) ?? '/',
    clientIp: clientIpFrom(headerStore),
    userAgent: headerStore.get('user-agent'),
  };
});

/** The return path to sign in again after visiting the current page. */
export async function currentPath(): Promise<string> {
  return safeReturnPath((await requestContext()).path) ?? '/office';
}

async function loginRedirect(): Promise<never> {
  const next = await currentPath();

  redirect(
    next === '/office' ? '/login' : `/login?next=${encodeURIComponent(next)}`,
  );
}

export async function serverRead<T>(
  path: string,
  options: ReadOptions = {},
): Promise<T> {
  const context = await requestContext();
  let response: Response;

  try {
    response = await callLaravel(path, {
      accessToken: context.accessToken,
      flowToken: context.flowToken,
      locale: options.locale ?? context.locale,
      region: context.region,
      clientIp: context.clientIp,
      userAgent: context.userAgent,
    });
  } catch {
    throw new ApiError(502, 'Service unavailable.', {}, 'api_unreachable');
  }

  const body: unknown = await response.json().catch(() => null);

  if (response.ok) {
    return body as T;
  }

  const error = toApiError(response.status, body);

  if (options.passThrough?.includes(response.status)) {
    throw error;
  }

  switch (response.status) {
    case 401:
      if (context.accessToken !== null) {
        // The token was revoked (sign-out elsewhere, password change, ban).
        redirect(
          `/session-expired?next=${encodeURIComponent(await currentPath())}`,
        );
      }

      return loginRedirect();
    case 403:
      forbidden();
    case 404:
      notFound();
    case 409:
      if (error.code === 'already_authenticated') {
        redirect('/office');
      }
      throw error;
    case 503:
      if (error.code === 'office_maintenance') {
        redirect('/maintenance');
      }
      throw error;
    default:
      throw error;
  }
}

/** Who is visiting: account, region, cart size and impersonation (guests included). */
export const getSession = cache(async (): Promise<SessionData> => {
  const context = await requestContext();
  const session = await serverRead<
    Omit<SessionData, 'locale' | 'telegram'>
  >('/session', {
    passThrough: [401],
  }).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }

    throw error;
  });
  const fallback: Omit<SessionData, 'locale' | 'telegram'> = {
    user: null,
    region: { code: 'UZ', currency: 'UZS', rate: '0', locked: false },
    cartCount: 0,
    impersonation: { active: false, fundsLocked: false, user: null },
  };
  const data = session ?? fallback;
  const accountLocale = data.user?.locale;

  return {
    ...data,
    locale: context.locale ?? (isLocale(accountLocale) ? accountLocale : 'ru'),
    telegram: context.telegram,
  };
});

/** Pages for signed-in accounts: the account, or a redirect to sign in. */
export async function requireUser() {
  const session = await getSession();

  if (session.user === null) {
    return loginRedirect();
  }

  return { ...session, user: session.user };
}
