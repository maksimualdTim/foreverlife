import { NextResponse, type NextRequest } from 'next/server';

import { publicUrl } from '@/lib/site/public-url';
import {
  PRIVATE_REDIRECT_HEADERS,
  catalogQuery,
  preferredLocale,
  withQuery,
} from '@/lib/site/redirects';

/** /catalog without a language opens the catalogue in the visitor's language. */
export async function GET(request: NextRequest) {
  const path = withQuery(
    `/${await preferredLocale(request)}/catalog`,
    catalogQuery(request.nextUrl.searchParams),
  );

  return NextResponse.redirect(publicUrl(path, request), {
    status: 302,
    headers: PRIVATE_REDIRECT_HEADERS,
  });
}
