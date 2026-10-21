import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import Bonuses from '@/views/admin/bonuses/index';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () => privateMetadata('admin.bonuses.title');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, [
    'period_id',
    'page',
    'events_page',
  ]);
  const data = await serverRead<Parameters<typeof Bonuses>[0]>(
    `/admin/bonuses${query}`,
  );

  return <Bonuses key={query} {...data} />;
}
