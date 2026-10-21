import { permanentRedirect } from 'next/navigation';

import { seoMetadata } from '@/lib/seo';
import { listing, listingSeo, searchQuery } from '@/lib/shop/pages';
import { localeParam } from '@/lib/site/locale-param';
import Category from '@/views/shop/category';

type Props = {
  params: Promise<{ locale: string; type: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function load({ params, searchParams }: Props) {
  const [locale, { type }, search] = await Promise.all([
    localeParam(params),
    params,
    searchParams,
  ]);

  if (type === 'packages') {
    permanentRedirect(`/${locale}/catalog`);
  }

  const query = searchQuery(search);
  const cursor = typeof search.cursor === 'string' ? search.cursor : null;
  const data = await listing(locale, decodeURIComponent(type), query, cursor);

  return { locale, data, seo: listingSeo(locale, data, search) };
}

export async function generateMetadata(props: Props) {
  const page = await load(props);

  return seoMetadata(page.seo, page.locale);
}

export default async function Page(props: Props) {
  const page = await load(props);

  return (
    <Category
      key={`${page.data.category?.slug}:${page.data.query}`}
      {...page.data}
      seo={page.seo}
      locale={page.locale}
    />
  );
}
