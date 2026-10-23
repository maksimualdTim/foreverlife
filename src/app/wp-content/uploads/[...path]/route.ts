import { NextResponse, type NextRequest } from 'next/server';

import { publicUrl } from '@/lib/site/public-url';
import { siteConfig } from '@/lib/site/content';

const redirects = siteConfig.media_redirects as Record<string, string>;

/** Files of the former WordPress site moved to /website/media (served by the API). */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const destination =
    redirects[
      `wp-content/uploads/${path.map((part) => decodeURIComponent(part)).join('/')}`
    ];

  if (destination === undefined) {
    return new NextResponse('Not Found', { status: 404 });
  }

  return NextResponse.redirect(publicUrl(destination, request), 301);
}
