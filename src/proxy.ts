import { NextResponse, type NextRequest } from 'next/server';

import { publicUrl } from '@/lib/site/public-url';
import { isLocale } from '@/i18n/config';
import {
  callLaravel,
  clearTokens,
  clientIpFrom,
  refreshTokens,
  writeTokens,
  type TokenPair,
} from '@/lib/api/laravel';
import { readCredentials } from '@/lib/api/session-cookies';
import {
  ACCESS_COOKIE,
  LOCALE_COOKIE,
  REFRESH_COOKIE,
  encodeRefresh,
  preferenceCookie,
} from '@/lib/auth/cookies';
import { safeReturnPath } from '@/lib/auth/return-path';
import { LOCALE_HEADER, PATH_HEADER } from '@/lib/api/request-headers';
import { legacyRedirect } from '@/lib/site/legacy';

/**
 * Runs before every page render:
 *
 * - rotates an expired access token with the refresh cookie, so server
 *   components render with a valid token (they cannot set cookies);
 * - resolves the page language (URL prefix, then the remembered choice) and
 *   remembers a language chosen through a localized URL;
 * - answers the former WordPress URLs with permanent redirects;
 * - sends signed-out visitors of the partner office to the sign-in page.
 *
 * Laravel still authorizes every request; these checks only spare a round trip.
 */

const LOCALIZED = /^\/(ru|uz|kk)(?=\/|$)/;

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const legacy = legacyRedirect(pathname, request.nextUrl.searchParams);

  if (legacy !== null) {
    return NextResponse.redirect(publicUrl(legacy, request), 301);
  }

  const credentials = readCredentials(request.cookies);
  const pathLocale = LOCALIZED.exec(pathname)?.[1] ?? null;
  const locale = isLocale(pathLocale) ? pathLocale : credentials.locale;
  const context = {
    clientIp: clientIpFrom(request.headers),
    userAgent: request.headers.get('user-agent'),
    locale,
  };

  let rotated: TokenPair | null = null;
  let signedOut = false;

  if (credentials.accessToken === null && credentials.refresh !== null) {
    try {
      rotated = await refreshTokens(credentials.refresh.token, context);
      signedOut = rotated === null;
    } catch {
      // Laravel is unreachable: render as a guest and keep the cookies.
    }
  }

  const accessToken = rotated?.access_token ?? credentials.accessToken;
  const signedIn = accessToken !== null;

  if (pathname.startsWith('/office') && !signedIn) {
    const login = publicUrl('/login', request);
    const next = safeReturnPath(`${pathname}${search}`);

    if (next !== null && next !== '/office') {
      login.searchParams.set('next', next);
    }

    const response = NextResponse.redirect(login);

    if (signedOut) clearTokens(response.cookies);

    return response;
  }

  const rememberLocale =
    isLocale(pathLocale) && pathLocale !== credentials.locale;

  // A language chosen through a localized URL is also the account's language.
  if (rememberLocale && signedIn) {
    await callLaravel('/locale', {
      ...context,
      method: 'POST',
      accessToken,
      contentType: 'application/json',
      body: JSON.stringify({ locale: pathLocale }),
    }).catch(() => null);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LOCALE_HEADER, locale ?? '');
  requestHeaders.set(PATH_HEADER, `${pathname}${search}`);

  if (rotated !== null || signedOut) {
    // Server components of this request read the rotated credentials.
    request.cookies.delete(ACCESS_COOKIE);
    request.cookies.delete(REFRESH_COOKIE);

    if (rotated !== null) {
      request.cookies.set(ACCESS_COOKIE, rotated.access_token);
      request.cookies.set(
        REFRESH_COOKIE,
        encodeRefresh(
          rotated.refresh_token,
          credentials.refresh?.remember ?? false,
        ),
      );
    }

    requestHeaders.set('cookie', request.cookies.toString());
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });

  if (rotated !== null) {
    writeTokens(
      response.cookies,
      rotated,
      credentials.refresh?.remember ?? false,
    );
  } else if (signedOut) {
    clearTokens(response.cookies);
  }

  if (rememberLocale && pathLocale !== null) {
    response.cookies.set(LOCALE_COOKIE, pathLocale, preferenceCookie());
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!api/|_next/|website/|storage/|documents/|statuses/|logo/|shape/|favicon\\.ico|robots\\.txt|sitemap\\.xml|wp-content/).*)',
  ],
};
