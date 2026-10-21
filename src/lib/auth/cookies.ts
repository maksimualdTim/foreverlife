/**
 * Names and attributes of the cookies the website keeps. Every credential is
 * HttpOnly: browser code never sees a token, only the Next.js server does.
 */

export const ACCESS_COOKIE = 'fl_at';
export const REFRESH_COOKIE = 'fl_rt';
export const FLOW_COOKIE = 'fl_flow';
export const LOCALE_COOKIE = 'locale';
export const REGION_COOKIE = 'region';

/** Refresh before the access token actually lapses on Laravel's clock. */
export const ACCESS_SKEW_SECONDS = 30;

/** One year, like the language and region cookies Laravel used to set. */
export const PREFERENCE_MAX_AGE = 60 * 60 * 24 * 365;

/** Laravel's workflow session lifetime (SESSION_LIFETIME, minutes). */
export const FLOW_MAX_AGE = 60 * 120;

export type CookieOptions = {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'lax';
  path: string;
  maxAge?: number;
};

export function cookieSecure(): boolean {
  const configured = process.env.COOKIE_SECURE;

  if (configured !== undefined && configured !== '') {
    return configured === 'true';
  }

  return process.env.NODE_ENV === 'production';
}

export function credentialCookie(maxAge?: number): CookieOptions {
  return {
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: 'lax',
    path: '/',
    ...(maxAge === undefined ? {} : { maxAge }),
  };
}

export function preferenceCookie(): CookieOptions {
  return { ...credentialCookie(PREFERENCE_MAX_AGE), httpOnly: false };
}

/** The refresh cookie stores whether the person chose «remember me». */
export function encodeRefresh(token: string, remember: boolean): string {
  return `${remember ? '1' : '0'}.${token}`;
}

export function decodeRefresh(
  value: string | undefined,
): { token: string; remember: boolean } | null {
  if (!value || value.length < 3 || value[1] !== '.') {
    return null;
  }

  return { token: value.slice(2), remember: value[0] === '1' };
}
