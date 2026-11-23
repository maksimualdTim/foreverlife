import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { RanksResponse } from '@/features/admin/reports/types';
import ReportRanks from '@/views/admin/reports/ranks';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () =>
  privateMetadata('admin.reports.ranks.title');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, [
    'rank',
    'q',
    'limit',
    'page',
  ]);
  const data = await serverRead<RanksResponse>(`/admin/reports/ranks${query}`);

  return <ReportRanks {...data} />;
}
