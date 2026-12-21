import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type {
  BonusesResponse,
  PoolBonusesResponse,
} from '@/features/admin/reports/types';
import ReportPoolBonuses from '@/views/admin/reports/pool-bonuses';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () =>
  privateMetadata('admin.reports.bonuses.pool.title');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, ['q', 'page']);
  const [summary, payouts] = await Promise.all([
    serverRead<PoolBonusesResponse>('/admin/reports/pool-bonuses'),
    serverRead<BonusesResponse>(`/admin/reports/bonuses/pool${query}`),
  ]);

  return <ReportPoolBonuses summary={summary} payouts={payouts} />;
}
