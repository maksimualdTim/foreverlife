import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { getSession } from '@/lib/api/server';
import { serverT } from '@/lib/i18n/server';

/** Sign-in, registration and recovery stay out of search (robots.txt too). */
export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSession();

  return {
    description: serverT(locale)('brand.description'),
    robots: { index: false, follow: false },
  };
}

export default function AuthGroupLayout({ children }: { children: ReactNode }) {
  return children;
}
