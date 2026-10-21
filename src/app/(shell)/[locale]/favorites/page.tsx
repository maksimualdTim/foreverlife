import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import { localeParam } from '@/lib/site/locale-param';
import Favorites from '@/views/shop/favorites';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type FavoritesProps = Parameters<typeof Favorites>[0];

export const generateMetadata = () => privateMetadata('store.favorites.title');

export default async function Page({ params, searchParams }: Props) {
  const [locale, search] = await Promise.all([
    localeParam(params),
    searchParams,
  ]);
  const page =
    typeof search.page === 'string' && /^\d+$/.test(search.page)
      ? `?page=${search.page}`
      : '';
  const data = await serverRead<Omit<FavoritesProps, 'locale'>>(
    `/${locale}/favorites${page}`,
    { locale },
  );

  return <Favorites {...data} locale={locale} />;
}
