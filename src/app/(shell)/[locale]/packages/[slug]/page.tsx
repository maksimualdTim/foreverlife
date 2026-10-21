import { notFound, permanentRedirect } from 'next/navigation';

import { serverRead } from '@/lib/api/server';
import { localeParam } from '@/lib/site/locale-param';

type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Former package pages (/packages/{slug}?variant=) now live under /programs. */
export default async function Page({ params, searchParams }: Props) {
  const [locale, { slug }, search] = await Promise.all([
    localeParam(params),
    params,
    searchParams,
  ]);
  const target = await serverRead<{ code: string; variants: number[] }>(
    `/catalog/packages/${encodeURIComponent(slug)}`,
    { locale },
  );
  const variant = search.variant;

  if (variant === undefined) {
    permanentRedirect(`/${locale}/programs/${target.code}`);
  }

  if (
    typeof variant !== 'string' ||
    !/^\d+$/.test(variant) ||
    !target.variants.includes(Number(variant))
  ) {
    notFound();
  }

  permanentRedirect(`/${locale}/programs/${target.code}/${Number(variant)}`);
}
