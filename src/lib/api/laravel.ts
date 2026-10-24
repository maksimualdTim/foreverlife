import 'server-only';

import { createHash } from 'node:crypto';

import {
  ACCESS_COOKIE,
  ACCESS_SKEW_SECONDS,
  FLOW_COOKIE,
  FLOW_MAX_AGE,
  REFRESH_COOKIE,
  credentialCookie,
  encodeRefresh,
  type CookieOptions,
} from '@/lib/auth/cookies';

/**
 * Server-side transport to the Laravel API. Only the Next.js server talks to
 * Laravel with credentials; the browser talks to Next.js.
 */

export type TokenPair = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  refresh_expires_in: number;
};

export type LaravelRequest = {
  method?: string;
  body?: BodyInit | null;
  contentType?: string | null;
  accessToken?: string | null;
  flowToken?: string | null;
  locale?: string | null;
  region?: string | null;
  /** The visitor's address and agent, for rate limits and consent records. */
  clientIp?: string | null;
  userAgent?: string | null;
  /** Idempotency id of a token rotation (X-Refresh-Request). */
  refreshRequest?: string;
  signal?: AbortSignal;
};

type CookieWriter = {
  set(name: string, value: string, options: CookieOptions): unknown;
  delete(name: string): unknown;
};

export function laravelOrigin(): string {
  return (process.env.LARAVEL_API_URL ?? 'http://127.0.0.1:8000').replace(
    /\/+$/,
    '',
  );
}

export async function callLaravel(
  path: string,
  request: LaravelRequest = {},
): Promise<Response> {
  const headers = new Headers({ Accept: 'application/json' });

  if (request.contentType) headers.set('Content-Type', request.contentType);
  if (request.accessToken)
    headers.set('Authorization', `Bearer ${request.accessToken}`);
  if (request.flowToken) headers.set('X-Flow-Token', request.flowToken);
  if (request.locale) headers.set('X-Locale', request.locale);
  if (request.region) headers.set('X-Region', request.region);
  if (request.clientIp) headers.set('X-Forwarded-For', request.clientIp);
  if (request.userAgent) headers.set('User-Agent', request.userAgent);
  if (request.refreshRequest)
    headers.set('X-Refresh-Request', request.refreshRequest);

  return fetch(`${laravelOrigin()}/api/v1${path}`, {
    method: request.method ?? 'GET',
    headers,
    body: request.body ?? null,
    cache: 'no-store',
    redirect: 'manual',
    signal: request.signal,
    // Streams (multipart uploads) need half-duplex.
    ...(request.body instanceof ReadableStream ? { duplex: 'half' } : {}),
  } as RequestInit);
}

/**
 * Rotates a refresh token. Concurrent refreshes from one browser send the
 * same request id, so Laravel answers them with the same new pair instead of
 * treating the second as token reuse.
 */
export async function refreshTokens(
  refreshToken: string,
  context: Pick<LaravelRequest, 'clientIp' | 'userAgent' | 'locale'> = {},
): Promise<TokenPair | null> {
  const response = await callLaravel('/auth/refresh', {
    ...context,
    method: 'POST',
    contentType: 'application/json',
    body: JSON.stringify({ refresh_token: refreshToken }),
    refreshRequest: refreshRequestId(refreshToken),
  }).catch(() => null);

  if (response === null) {
    throw new Error('Laravel API is unreachable.');
  }

  if (!response.ok) {
    if (response.status >= 500) {
      throw new Error(`Token refresh failed with ${response.status}.`);
    }

    return null;
  }

  return (await response.json()) as TokenPair;
}

export function refreshRequestId(refreshToken: string): string {
  return createHash('sha256').update(refreshToken).digest('hex');
}

export function isTokenPair(value: unknown): value is TokenPair {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof (value as TokenPair).access_token === 'string' &&
    typeof (value as TokenPair).refresh_token === 'string'
  );
}

export function writeTokens(
  cookies: CookieWriter,
  pair: TokenPair,
  remember: boolean,
  embedded = false,
): void {
  cookies.set(
    ACCESS_COOKIE,
    pair.access_token,
    credentialCookie(
      Math.max(1, pair.expires_in - ACCESS_SKEW_SECONDS),
      embedded,
    ),
  );
  cookies.set(
    REFRESH_COOKIE,
    encodeRefresh(pair.refresh_token, remember),
    credentialCookie(
      remember ? Math.max(1, pair.refresh_expires_in) : undefined,
      embedded,
    ),
  );
}

export function clearTokens(cookies: CookieWriter, embedded = false): void {
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) {
    if (embedded) {
      // A partitioned cookie is only removed by an expired partitioned one.
      cookies.set(name, '', credentialCookie(0, true));
    } else {
      cookies.delete(name);
    }
  }
}

export function writeFlow(
  cookies: CookieWriter,
  flowToken: string,
  embedded = false,
): void {
  cookies.set(FLOW_COOKIE, flowToken, credentialCookie(FLOW_MAX_AGE, embedded));
}

/**
 * The visitor's address. Next.js runs behind TRUSTED_PROXY_COUNT reverse
 * proxies (default 1) that append to X-Forwarded-For, so the entry added by
 * the outermost trusted proxy is the client; entries left of it are
 * client-supplied and ignored. Laravel uses it for rate limits and records.
 */
export function clientIpFrom(headers: Headers): string | null {
  const forwarded = headers.get('x-forwarded-for');

  if (forwarded) {
    const entries = forwarded
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean);
    const hops = Math.max(
      1,
      Number.parseInt(process.env.TRUSTED_PROXY_COUNT ?? '1', 10) || 1,
    );

    return entries[Math.max(0, entries.length - hops)] ?? null;
  }

  return headers.get('x-real-ip');
}
