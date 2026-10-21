import { notFound } from 'next/navigation';

import { seoMetadata } from '@/lib/seo';
import { programPage, programSeo } from '@/lib/shop/pages';
import { localeParam } from '@/lib/site/locale-param';
import Program from '@/views/shop/program';

type Props = {
  params: Promise<{ locale: string; program: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function load({ params, searchParams }: Props) {
  const [locale, { program }, search] = await Promise.all([
    localeParam(params),
    params,
    searchParams,
  ]);

  if (program !== 'pro' && program !== 'elite') {
    notFound();
  }

  const data = await programPage(locale, program);

  return { locale, data, seo: programSeo(locale, program, data, search) };
}

export async function generateMetadata(props: Props) {
  const page = await load(props);

  return seoMetadata(page.seo, page.locale);
}

export default async function Page(props: Props) {
  const { locale, data, seo } = await load(props);

  return (
    <Program
      program={data.program}
      variants={data.variants}
      upgradeUrl={data.upgradeUrl}
      seo={seo}
      locale={locale}
    />
  );
}
