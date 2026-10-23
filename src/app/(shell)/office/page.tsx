import { redirect } from 'next/navigation';

import { getSession, serverRead } from '@/lib/api/server';
import { ADMIN_HOME } from '@/lib/auth/home-path';
import { privateMetadata } from '@/lib/metadata';
import OfficePage from '@/views/office/index';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata() {
  const { user } = await getSession();

  return privateMetadata(
    user?.role === 'partner' ? 'cabinet.payouts.title' : 'office.home.title',
  );
}

export default async function Page({ searchParams }: Props) {
  const [{ user }, { period }] = await Promise.all([
    getSession(),
    searchParams,
  ]);

  // Administrators have no partner office: every link to it opens the panel.
  if (user?.role === 'admin') {
    redirect(ADMIN_HOME);
  }

  const query =
    typeof period === 'string' ? `?${new URLSearchParams({ period })}` : '';
  const { payouts } = await serverRead<{
    payouts: Parameters<typeof OfficePage>[0];
  }>(`/dashboard${query}`);

  return <OfficePage {...payouts} />;
}
