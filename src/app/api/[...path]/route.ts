import { NextResponse, type NextRequest } from 'next/server';

import { isLocale } from '@/i18n/config';
import {
  callLaravel,
  clearTokens,
  clientIpFrom,
  isTokenPair,
  refreshTokens,
  writeFlow,
  writeTokens,
  type TokenPair,
} from '@/lib/api/laravel';
import { readCredentials } from '@/lib/api/session-cookies';
import {
  FLOW_COOKIE,
  LOCALE_COOKIE,
  preferenceCookie,
} from '@/lib/auth/cookies';

/**
 * Same-origin gateway from the browser to the Laravel API (/api/* →
 * Laravel /api/v1/*). It attaches the bearer token and workflow token kept in
 * HttpOnly cookies, rotates expired tokens, and turns token pairs issued by
 * Laravel into cookies, so browser code never handles a credential. It adds no
 * business logic: Laravel validates and authorizes every operation.
 */

const TOKEN_FIELDS = [
  'access_token',
  'refresh_token',
  'token_type',
  'expires_in',
  'refresh_expires_in',
];

/** Operations only the Next.js server may call. */
const INTERNAL = new Set(['auth/refresh']);

const SAFE_METHODS = new Set(['GET', 'HEAD']);

function sameOrigin(request: NextRequest): boolean {
  const site = request.headers.get('sec-fetch-site');

  if (site !== null) {
    return site === 'same-origin';
  }

  const origin = request.headers.get('origin');
  const host =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host');

  if (origin === null || host === null) {
    return false;
  }

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function handle(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  const { path: segments } = await context.params;
  const path = segments.map(encodeURIComponent).join('/');
  const method = request.method.toUpperCase();

  if (INTERNAL.has(path)) {
    return NextResponse.json({ message: 'Not Found' }, { status: 404 });
  }

  if (!SAFE_METHODS.has(method) && !sameOrigin(request)) {
    return NextResponse.json(
      { message: 'Cross-site request refused.', code: 'csrf' },
      { status: 403 },
    );
  }

  const credentials = readCredentials(request.cookies);
  const headerLocale = request.headers.get('x-locale');
  const forwarded = {
    clientIp: clientIpFrom(request.headers),
    userAgent: request.headers.get('user-agent'),
    locale: isLocale(headerLocale) ? headerLocale : credentials.locale,
  };
  const isLogout = path === 'auth/logout';

  let body: ArrayBuffer | string | null = SAFE_METHODS.has(method)
    ? null
    : await request.arrayBuffer();
  let contentType = request.headers.get('content-type');

  if (isLogout) {
    body = JSON.stringify({
      refresh_token: credentials.refresh?.token ?? null,
    });
    contentType = 'application/json';
  }

  let accessToken = credentials.accessToken;
  let rotated: TokenPair | null = null;
  let signedOut = false;

  const rotate = async (): Promise<boolean> => {
    if (credentials.refresh === null) {
      return false;
    }

    rotated = await refreshTokens(credentials.refresh.token, forwarded);
    accessToken = rotated?.access_token ?? null;
    signedOut = rotated === null;

    return rotated !== null;
  };

  try {
    if (accessToken === null && !isLogout) {
      await rotate();
    }

    const send = () =>
      callLaravel(`/${path}${request.nextUrl.search}`, {
        ...forwarded,
        method,
        body,
        contentType,
        accessToken,
        flowToken: credentials.flowToken,
        region: credentials.region,
      });

    let upstream = await send();

    if (
      upstream.status === 401 &&
      accessToken !== null &&
      rotated === null &&
      !isLogout &&
      (await rotate())
    ) {
      upstream = await send();
    }

    const { response, payload } = await relay(upstream, {
      rotated,
      signedOut: signedOut || isLogout || upstream.status === 401,
      remember: credentials.refresh?.remember ?? false,
      isLogout,
      embedded: credentials.telegram,
    });

    // The language chosen in the switch is remembered for the next visit.
    if (path === 'locale' && upstream.ok) {
      const chosen = (payload as { locale?: unknown } | null)?.locale;
      if (isLocale(chosen)) {
        response.cookies.set(
          LOCALE_COOKIE,
          chosen,
          preferenceCookie(credentials.telegram),
        );
      }
    }

    return response;
  } catch {
    return NextResponse.json(
      { message: 'Service unavailable.', code: 'api_unreachable' },
      { status: 502 },
    );
  }
}

async function relay(
  upstream: Response,
  state: {
    rotated: TokenPair | null;
    signedOut: boolean;
    remember: boolean;
    isLogout: boolean;
    /** Telegram Mini App: cookies usable inside Telegram Web's iframe. */
    embedded: boolean;
  },
): Promise<{ response: NextResponse; payload: unknown }> {
  const contentType = upstream.headers.get('content-type') ?? '';
  let response: NextResponse;
  let parsed: unknown = null;
  let issued: TokenPair | null = null;
  let remember = state.remember;

  if (contentType.includes('application/json')) {
    const text = await upstream.text();
    let payload: unknown = null;

    try {
      payload = text === '' ? null : JSON.parse(text);
    } catch {
      payload = null;
    }

    if (isTokenPair(payload)) {
      issued = {
        access_token: payload.access_token,
        refresh_token: payload.refresh_token,
        expires_in: payload.expires_in,
        refresh_expires_in: payload.refresh_expires_in,
      };
      const record = payload as unknown as Record<string, unknown>;

      if (typeof record.remember === 'boolean') {
        remember = record.remember;
      }

      for (const field of TOKEN_FIELDS) {
        delete record[field];
      }
      delete record.remember;
    }

    parsed = payload;
    response =
      payload === null
        ? new NextResponse(text === '' ? null : text, {
            status: upstream.status,
          })
        : NextResponse.json(payload, { status: upstream.status });
  } else {
    response = new NextResponse(upstream.body, { status: upstream.status });

    for (const header of [
      'content-type',
      'content-disposition',
      'content-length',
    ]) {
      const value = upstream.headers.get(header);

      if (value !== null) response.headers.set(header, value);
    }
  }

  for (const header of [
    'content-language',
    'retry-after',
    'x-ratelimit-remaining',
  ]) {
    const value = upstream.headers.get(header);

    if (value !== null) response.headers.set(header, value);
  }

  response.headers.set('Cache-Control', 'private, no-store, max-age=0');

  const flow = upstream.headers.get('x-flow-token');

  if (flow) {
    writeFlow(response.cookies, flow, state.embedded);
  }

  if (issued !== null) {
    writeTokens(response.cookies, issued, remember, state.embedded);
  } else if (state.signedOut) {
    clearTokens(response.cookies, state.embedded);
  } else if (state.rotated !== null) {
    writeTokens(response.cookies, state.rotated, remember, state.embedded);
  }

  if (state.isLogout) {
    response.cookies.delete(FLOW_COOKIE);
  }

  return { response, payload: parsed };
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
