import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import AdminOrdersPage from '@/views/admin/orders/index';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () => privateMetadata('commerce.orders');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, [
    'q',
    'status',
    'type',
    'wallet',
    'page',
  ]);
  const data = await serverRead<Parameters<typeof AdminOrdersPage>[0]>(
    `/admin/orders${query}`,
  );

  return <AdminOrdersPage {...data} />;
}
