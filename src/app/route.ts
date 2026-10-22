import { NextResponse, type NextRequest } from 'next/server';

import { publicUrl } from '@/lib/site/public-url';
import { siteConfig } from '@/lib/site/content';
import {
  PRIVATE_REDIRECT_HEADERS,
  preferredLocale,
} from '@/lib/site/redirects';

/** Old WordPress page ids (?p= / ?page_id=) of the former site. */
const LEGACY_PAGES: Record<number, string> = {
  2: 'parfume',
  106: 'self-care',
  147: 'about',
  167: 'team',
  388: 'blog',
};

/** ?fl= section numbers of the former home page. */
const ANCHORS: Record<string, string> = {
  '0': '',
  '1': '#collections',
  '2': '#team',
  '3': '#partners',
  '4': '#process',
  '5': '#news',
  '6': '#contacts',
};

/** The domain root opens the home page in the visitor's language. */
export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams;
  const id = search.get('p') ?? search.get('page_id');
  const locale = siteConfig.default_locale;

  if (id !== null) {
    for (const [slug, product] of Object.entries(siteConfig.products)) {
      if (String(product.id) === id) {
        return NextResponse.redirect(
          publicUrl(`/${locale}/products/${slug}`, request),
          301,
        );
      }
    }

    for (const [slug, article] of Object.entries(siteConfig.articles)) {
      if (String(article.id) === id) {
        return NextResponse.redirect(
          publicUrl(`/${locale}/blog/${slug}`, request),
          301,
        );
      }
    }

    const page = LEGACY_PAGES[Number(id)];

    if (page) {
      return NextResponse.redirect(
        publicUrl(`/${locale}/${page}`, request),
        301,
      );
    }
  }

  const anchor = ANCHORS[search.get('fl') ?? ''] ?? '';
  const target = publicUrl(
    `/${await preferredLocale(request)}${anchor}`,
    request,
  );

  return NextResponse.redirect(target, {
    status: 302,
    headers: PRIVATE_REDIRECT_HEADERS,
  });
}
