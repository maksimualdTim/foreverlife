import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { StatisticsResponse } from '@/features/admin/reports/types';
import ReportStatistics from '@/views/admin/reports/statistics';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () =>
  privateMetadata('admin.reports.statistics.title');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, ['year', 'market']);
  const data = await serverRead<StatisticsResponse>(
    `/admin/reports/statistics${query}`,
  );

  return <ReportStatistics {...data} />;
}
