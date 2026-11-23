import type { NextConfig } from 'next';

const laravel = (
  process.env.LARAVEL_API_URL ?? 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  /*
   * Every page renders on request with the visitor's session (prices depend
   * on the market, the header on the account), as the Laravel pages did.
   * Cache Components stays off until public pages get explicit caching.
   */
  cacheComponents: false,
  experimental: {
    agentFeedback: true,
    agentUpgrade: 'security',
    // forbidden() for 403 answers from Laravel.
    authInterrupts: true,
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async rewrites() {
    return [
      // Catalogue images uploaded in the admin panel live on Laravel's public disk.
      { source: '/storage/:path*', destination: `${laravel}/storage/:path*` },
      // Website media moved to the API; keeps relative and indexed URLs working.
      {
        source: '/website/media/:path*',
        destination: `${laravel}/website/media/:path*`,
      },
    ];
  },
};

export default nextConfig;
