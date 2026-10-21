import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { AppProviders } from '@/components/providers/app-providers';
import { getSession } from '@/lib/api/server';

import '@/styles/app.css';

export const metadata: Metadata = {
  title: 'Forever Life',
  icons: { icon: [{ url: '/logo/mark.svg', type: 'image/svg+xml' }] },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  ),
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f8f8fc',
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getSession();

  return (
    <html lang={session.locale}>
      <body>
        <AppProviders session={session}>{children}</AppProviders>
      </body>
    </html>
  );
}
