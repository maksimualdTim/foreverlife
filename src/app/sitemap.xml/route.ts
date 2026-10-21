import { locales } from '@/i18n/config';
import { callLaravel } from '@/lib/api/laravel';
import { SITE_PAGES, siteConfig } from '@/lib/site/content';
import { siteUrl } from '@/lib/seo';

/** Every public page in every language, with its language alternates. */
export async function GET() {
  const response = await callLaravel('/website/sitemap');

  if (!response.ok) {
    return new Response('Service Unavailable', { status: 503 });
  }

  const { products } = (await response.json()) as { products: string[] };
  const paths = [
    '',
    '/catalog',
    ...SITE_PAGES.map((page) => `/${page}`),
    '/business',
    '/catalog/perfumery',
    '/catalog/cosmetics',
    ...products.map((slug) => `/products/${slug}`),
    ...Object.keys(siteConfig.articles).map((slug) => `/blog/${slug}`),
  ];
  const escape = (value: string) =>
    value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const location = (path: string, locale: string) =>
    escape(siteUrl(`/${locale}${path}`));
  const entries = paths.flatMap((path) =>
    locales.map(
      (locale) => `    <url>
        <loc>${location(path, locale)}</loc>
${locales.map((language) => `        <xhtml:link rel="alternate" hreflang="${language}" href="${location(path, language)}"/>`).join('\n')}
        <xhtml:link rel="alternate" hreflang="x-default" href="${location(path, siteConfig.default_locale)}"/>
    </url>`,
    ),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=UTF-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
