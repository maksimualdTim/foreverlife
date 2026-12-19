import type { DashboardResponse } from '@/features/admin/dashboard/types';
import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import AdminDashboard from '@/views/admin/dashboard';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () => privateMetadata('admin.dashboard.title');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, ['from', 'to', 'market']);
  const data = await serverRead<DashboardResponse>(`/admin/dashboard${query}`);

  return <AdminDashboard {...data} />;
}
