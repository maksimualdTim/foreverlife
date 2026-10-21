import { notFound, permanentRedirect } from 'next/navigation';

import { serverRead } from '@/lib/api/server';
import { seoMetadata } from '@/lib/seo';
import {
  catalogIndex,
  catalogSeo,
  listing,
  listingSeo,
  searchQuery,
} from '@/lib/shop/pages';
import { localeParam } from '@/lib/site/locale-param';
import Catalog from '@/views/shop/catalog';
import Category from '@/views/shop/category';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function load({ params, searchParams }: Props) {
  const [locale, search] = await Promise.all([
    localeParam(params),
    searchParams,
  ]);
  const query = searchQuery(search);
  const type = search.type;

  // Former ?type= catalogue filters became category pages.
  if (type !== undefined) {
    if (typeof type !== 'string') {
      notFound();
    }

    if (type === '' || type === 'packages') {
      permanentRedirect(
        `/${locale}/catalog${query === '' ? '' : `?${new URLSearchParams({ q: query })}`}`,
      );
    }

    await serverRead(
      `/catalog/products?${new URLSearchParams({ category: type })}`,
      { locale },
    );
    permanentRedirect(
      `/${locale}/catalog/${encodeURIComponent(type)}${query === '' ? '' : `?${new URLSearchParams({ q: query })}`}`,
    );
  }

  if (query !== '') {
    const cursor = typeof search.cursor === 'string' ? search.cursor : null;
    const data = await listing(locale, null, query, cursor);

    return {
      kind: 'search' as const,
      locale,
      data,
      seo: listingSeo(locale, data, search),
    };
  }

  return {
    kind: 'index' as const,
    locale,
    data: await catalogIndex(locale),
    seo: catalogSeo(locale, search),
  };
}

export async function generateMetadata(props: Props) {
  const page = await load(props);

  return seoMetadata(page.seo, page.locale);
}

export default async function Page(props: Props) {
  const page = await load(props);

  return page.kind === 'search' ? (
    <Category
      key={page.data.query}
      {...page.data}
      seo={page.seo}
      locale={page.locale}
    />
  ) : (
    <Catalog {...page.data} seo={page.seo} locale={page.locale} />
  );
}
