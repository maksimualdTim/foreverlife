import { seoMetadata } from '@/lib/seo';
import { localeParam } from '@/lib/site/locale-param';
import { businessProps } from '@/lib/site/pages';
import Business from '@/views/site/business';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = await localeParam(params);

  return seoMetadata((await businessProps(locale)).seo, locale);
}

export default async function Page({ params }: Props) {
  const props = await businessProps(await localeParam(params));

  return <Business {...(props as unknown as Parameters<typeof Business>[0])} />;
}
