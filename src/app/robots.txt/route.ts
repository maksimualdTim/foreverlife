import { siteUrl } from '@/lib/seo';

export function GET() {
  const body = `User-agent: *
Disallow: /office
Disallow: /login
Disallow: /register
Disallow: /api/
Disallow: /maintenance
Sitemap: ${siteUrl('/sitemap.xml')}
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=UTF-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
