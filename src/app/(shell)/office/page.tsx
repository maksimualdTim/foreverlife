import { getSession, serverRead } from '@/lib/api/server';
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
  const { period } = await searchParams;
  const query =
    typeof period === 'string' ? `?${new URLSearchParams({ period })}` : '';
  const { payouts } = await serverRead<{
    payouts: Parameters<typeof OfficePage>[0];
  }>(`/dashboard${query}`);

  return <OfficePage {...payouts} />;
}
