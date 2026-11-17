import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { TravelersResponse } from '@/features/admin/reports/types';
import ReportTravelers from '@/views/admin/reports/travelers';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () =>
  privateMetadata('admin.reports.travelers.title');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, [
    'traveled',
    'status',
    'from',
    'to',
    'q',
    'trips_count',
    'page',
  ]);
  const data = await serverRead<TravelersResponse>(
    `/admin/reports/travelers${query}`,
  );

  return <ReportTravelers key={query} {...data} />;
}
