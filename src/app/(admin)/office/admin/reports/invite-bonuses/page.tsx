import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { BonusesResponse } from '@/features/admin/reports/types';
import ReportBonuses from '@/views/admin/reports/bonuses';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () =>
  privateMetadata('admin.reports.bonuses.invite.title');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, ['q', 'page']);
  const data = await serverRead<BonusesResponse>(
    `/admin/reports/bonuses/invite${query}`,
  );

  return <ReportBonuses type="invite" {...data} />;
}
