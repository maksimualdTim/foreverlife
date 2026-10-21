import type { Quote } from '@/features/shop/types';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import { localeParam } from '@/lib/site/locale-param';
import Cart from '@/views/shop/cart';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () => privateMetadata('store.cart.title');

export default async function Page({ params, searchParams }: Props) {
  const [locale, search] = await Promise.all([
    localeParam(params),
    searchParams,
  ]);
  const { quote } = await serverRead<{ quote: Quote }>(`/${locale}/cart`, {
    locale,
  });
  const notice =
    search.notice === 'intent-failed' || search.notice === 'cart-unavailable'
      ? search.notice
      : null;

  return (
    <Cart
      key={notice ?? 'cart'}
      quote={quote}
      notice={notice}
      locale={locale}
    />
  );
}
