import { NextResponse, type NextRequest } from 'next/server';

import { clearTokens } from '@/lib/api/laravel';
import { safeReturnPath } from '@/lib/auth/return-path';

/**
 * Laravel rejected the token a page was rendered with (signed out elsewhere,
 * password changed, account blocked): forget it and sign in again.
 */
export function GET(request: NextRequest) {
  const login = new URL('/login', request.url);
  const next = safeReturnPath(request.nextUrl.searchParams.get('next'));

  if (next !== null && next !== '/office') {
    login.searchParams.set('next', next);
  }

  const response = NextResponse.redirect(login);
  clearTokens(response.cookies);
  response.headers.set('Cache-Control', 'private, no-store');

  return response;
}
