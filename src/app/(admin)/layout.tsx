import type { Metadata } from 'next';
import { forbidden } from 'next/navigation';
import type { ReactNode } from 'react';

import AdminShell from '@/layouts/admin-shell/admin-shell';
import { getSession } from '@/lib/api/server';

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * The admin panel. Laravel authorizes every screen and operation; the role
 * check here only keeps the admin navigation away from other accounts.
 */
export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = await getSession();

  if (user?.role !== 'admin') {
    forbidden();
  }

  return <AdminShell>{children}</AdminShell>;
}
