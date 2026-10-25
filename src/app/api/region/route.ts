import { NextResponse, type NextRequest } from 'next/server';

import {
  REGION_COOKIE,
  TELEGRAM_COOKIE,
  preferenceCookie,
} from '@/lib/auth/cookies';

/**
 * Remembers the market whose prices a guest sees (UZ or KZ). Laravel reads
 * it from the X-Region header; signed-in accounts are bound to their own
 * market there regardless of this choice.
 */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    region?: unknown;
  } | null;
  const region = body?.region;

  if (region !== 'UZ' && region !== 'KZ') {
    return NextResponse.json(
      {
        message: 'The given data was invalid.',
        errors: { region: ['The selected region is invalid.'] },
      },
      { status: 422 },
    );
  }

  const response = NextResponse.json({ region });
  response.cookies.set(
    REGION_COOKIE,
    region,
    preferenceCookie(request.cookies.get(TELEGRAM_COOKIE)?.value === '1'),
  );

  return response;
}
