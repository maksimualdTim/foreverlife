import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import AdminOrdersPage from '@/views/admin/orders/index';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
type OrdersProps = Parameters<typeof AdminOrdersPage>[0];

export const generateMetadata = () => privateMetadata('commerce.orders');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, [
    'q',
    'status',
    'type',
    'wallet',
    'page',
  ]);
  const data = await serverRead<Pick<OrdersProps, 'orders' | 'filters'>>(
    `/admin/orders${query}`,
  );

  return (
    <AdminOrdersPage
      key={query}
      orders={data.orders}
      filters={data.filters}
      isAdmin
    />
  );
}
