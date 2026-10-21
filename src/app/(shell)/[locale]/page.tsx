import { seoMetadata } from '@/lib/seo';
import { localeParam } from '@/lib/site/locale-param';
import { homeProps } from '@/lib/site/pages';
import Home from '@/views/site/home';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = await localeParam(params);

  return seoMetadata((await homeProps(locale)).seo, locale);
}

export default async function Page({ params }: Props) {
  const props = await homeProps(await localeParam(params));

  return <Home {...(props as unknown as Parameters<typeof Home>[0])} />;
}
