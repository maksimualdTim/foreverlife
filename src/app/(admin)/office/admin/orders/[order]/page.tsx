import type { Order } from '@/features/commerce/types';
import { getSession, serverRead } from '@/lib/api/server';
import { pageTitle, serverT } from '@/lib/i18n/server';
import AdminOrderPage from '@/views/admin/orders/show';

type Props = { params: Promise<{ order: string }> };

const load = async (params: Props['params']) => {
  const { order } = await params;

  return serverRead<{ order: Order }>(
    `/admin/orders/${encodeURIComponent(order)}`,
  );
};

export async function generateMetadata({ params }: Props) {
  const [{ order }, { locale }] = await Promise.all([
    load(params),
    getSession(),
  ]);

  return {
    title: {
      absolute: pageTitle(
        `${serverT(locale)('commerce.order')} ${order.public_id}`,
      ),
    },
  };
}

export default async function Page({ params }: Props) {
  const { order } = await load(params);

  return <AdminOrderPage order={order} isAdmin />;
}
