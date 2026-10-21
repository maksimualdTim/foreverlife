import { orderView } from '@/lib/api/office';
import { serverRead } from '@/lib/api/server';
import { pageTitle, serverT } from '@/lib/i18n/server';
import { getSession } from '@/lib/api/server';
import OrderDetails from '@/views/office/orders/show';

type Props = { params: Promise<{ order: string }> };

const load = async (params: Props['params']) => {
  const { order } = await params;

  return serverRead<{ data: Parameters<typeof orderView>[0] }>(
    `/orders/${encodeURIComponent(order)}`,
  );
};

export async function generateMetadata({ params }: Props) {
  const [{ data }, { locale }] = await Promise.all([
    load(params),
    getSession(),
  ]);

  return {
    title: {
      absolute: pageTitle(
        `${serverT(locale)('commerce.order')} ${data.public_id}`,
      ),
    },
  };
}

export default async function Page({ params }: Props) {
  const { data } = await load(params);

  return <OrderDetails order={orderView(data)} />;
}
