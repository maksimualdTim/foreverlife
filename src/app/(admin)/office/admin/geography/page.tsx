import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import Geography from '@/views/admin/geography/index';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () => privateMetadata('admin.geography.title');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, [
    'country',
    'region_id',
    'page',
  ]);
  const data = await serverRead<Parameters<typeof Geography>[0]>(
    `/admin/geography${query}`,
  );

  return <Geography key={`${data.country}:${data.regionId ?? ''}`} {...data} />;
}
