import { notFound } from 'next/navigation';

import { seoMetadata } from '@/lib/seo';
import { variantPage, variantSeo } from '@/lib/shop/pages';
import { localeParam } from '@/lib/site/locale-param';
import ProgramVariant from '@/views/shop/program-variant';

type Props = {
  params: Promise<{ locale: string; program: string; variant: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function load({ params, searchParams }: Props) {
  const [locale, { program, variant }, search] = await Promise.all([
    localeParam(params),
    params,
    searchParams,
  ]);

  if (program !== 'pro' && program !== 'elite') {
    notFound();
  }

  const data = await variantPage(locale, program, variant);

  return { locale, data, seo: variantSeo(locale, program, data, search) };
}

export async function generateMetadata(props: Props) {
  const page = await load(props);

  return seoMetadata(page.seo, page.locale);
}

export default async function Page(props: Props) {
  const { locale, data, seo } = await load(props);

  return (
    <ProgramVariant
      program={data.program}
      variant={data.variant}
      canPurchase={data.canPurchase}
      upgradeOnly={data.upgradeOnly}
      upgrade={data.upgrade}
      notice={data.notice}
      seo={seo}
      locale={locale}
    />
  );
}
