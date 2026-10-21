import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import { localeParam } from '@/lib/site/locale-param';
import Confirmation from '@/views/shop/confirmation';

type Props = { params: Promise<{ locale: string; order: string }> };
type ConfirmationProps = Parameters<typeof Confirmation>[0];

export const generateMetadata = () =>
  privateMetadata('store.confirmation.title');

export default async function Page({ params }: Props) {
  const [locale, { order }] = await Promise.all([localeParam(params), params]);
  const data = await serverRead<Pick<ConfirmationProps, 'order'>>(
    `/${locale}/orders/${encodeURIComponent(order)}/confirmation`,
    { locale },
  );

  return <Confirmation order={data.order} locale={locale} />;
}
