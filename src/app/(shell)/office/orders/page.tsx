import type { Order } from '@/features/commerce/types';
import { orderView, websitePage } from '@/lib/api/office';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import Orders from '@/views/office/orders/index';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () => privateMetadata('commerce.orders');

export default async function Page({ searchParams }: Props) {
  const { page } = await searchParams;
  const number = typeof page === 'string' && /^\d+$/.test(page) ? page : '1';
  const orders = await serverRead<Parameters<typeof websitePage<Order>>[0]>(
    `/orders?page=${number}`,
  );
  const view = websitePage(orders, '/office/orders');

  return <Orders orders={{ ...view, data: view.data.map(orderView) }} />;
}
