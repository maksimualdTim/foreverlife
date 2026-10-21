import { seoMetadata } from '@/lib/seo';
import { productPage, productSeo } from '@/lib/shop/pages';
import { localeParam } from '@/lib/site/locale-param';
import Product from '@/views/shop/product';

type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function load({ params, searchParams }: Props) {
  const [locale, { slug }, search] = await Promise.all([
    localeParam(params),
    params,
    searchParams,
  ]);
  const data = await productPage(locale, decodeURIComponent(slug));

  return { locale, data, seo: productSeo(locale, slug, data, search) };
}

export async function generateMetadata(props: Props) {
  const page = await load(props);

  return seoMetadata(page.seo, page.locale);
}

export default async function Page(props: Props) {
  const { locale, data, seo } = await load(props);

  return (
    <Product
      product={data.product}
      related={data.related}
      seo={seo}
      locale={locale}
    />
  );
}
