import { NextResponse, type NextRequest } from 'next/server';

import { publicUrl } from '@/lib/site/public-url';
import { clearTokens } from '@/lib/api/laravel';
import { TELEGRAM_COOKIE } from '@/lib/auth/cookies';
import { safeReturnPath } from '@/lib/auth/return-path';

/**
 * Laravel rejected the token a page was rendered with (signed out elsewhere,
 * password changed, account blocked): forget it and sign in again.
 */
export function GET(request: NextRequest) {
  const login = publicUrl('/login', request);
  const next = safeReturnPath(request.nextUrl.searchParams.get('next'));

  if (next !== null && next !== '/office') {
    login.searchParams.set('next', next);
  }

  const response = NextResponse.redirect(login);
  clearTokens(
    response.cookies,
    request.cookies.get(TELEGRAM_COOKIE)?.value === '1',
  );
  response.headers.set('Cache-Control', 'private, no-store');

  return response;
}
