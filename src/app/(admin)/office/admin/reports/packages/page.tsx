import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { PackageOrdersResponse } from '@/features/admin/reports/types';
import ReportPackageOrders from '@/views/admin/reports/package-orders';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () =>
  privateMetadata('admin.reports.packages.title');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, ['q', 'package', 'page']);
  const data = await serverRead<PackageOrdersResponse>(
    `/admin/reports/packages${query}`,
  );

  return <ReportPackageOrders kind="packages" {...data} />;
}
