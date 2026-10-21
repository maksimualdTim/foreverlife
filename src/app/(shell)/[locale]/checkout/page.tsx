import { redirect } from 'next/navigation';

import { ApiError } from '@/lib/api/errors';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import { localeParam } from '@/lib/site/locale-param';
import Checkout from '@/views/shop/checkout';

type Props = { params: Promise<{ locale: string }> };
type CheckoutProps = Parameters<typeof Checkout>[0];

export const generateMetadata = () => privateMetadata('store.checkout.title');

export default async function Page({ params }: Props) {
  const locale = await localeParam(params);
  const data = await serverRead<Omit<CheckoutProps, 'locale'>>(
    `/${locale}/checkout`,
    {
      locale,
      passThrough: [422],
    },
  ).catch((error: unknown) => {
    // Unavailable or empty cart: back to the cart with Laravel's reason shown there.
    if (error instanceof ApiError && error.status === 422) {
      redirect(`/${locale}/cart?notice=cart-unavailable`);
    }

    throw error;
  });

  return <Checkout {...data} locale={locale} />;
}
