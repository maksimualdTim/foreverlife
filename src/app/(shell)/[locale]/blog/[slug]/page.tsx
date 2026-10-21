import { notFound } from 'next/navigation';

import { seoMetadata } from '@/lib/seo';
import { localeParam } from '@/lib/site/locale-param';
import { articleProps } from '@/lib/site/pages';
import Article from '@/views/site/article';

type Props = { params: Promise<{ locale: string; slug: string }> };

async function load(params: Props['params']) {
  const locale = await localeParam(params);
  const props = articleProps(locale, (await params).slug);

  if (props === null) {
    notFound();
  }

  return props;
}

export async function generateMetadata({ params }: Props) {
  const props = await load(params);

  return seoMetadata(props.seo, props.locale);
}

export default async function Page({ params }: Props) {
  const props = await load(params);

  return <Article {...(props as unknown as Parameters<typeof Article>[0])} />;
}
