import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { BonusesResponse } from '@/features/admin/reports/types';
import ReportBonuses from '@/views/admin/reports/bonuses';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () =>
  privateMetadata('admin.reports.bonuses.cashback.title');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, ['q', 'page']);
  const data = await serverRead<BonusesResponse>(
    `/admin/reports/bonuses/cashback${query}`,
  );

  return <ReportBonuses type="cashback" {...data} />;
}
