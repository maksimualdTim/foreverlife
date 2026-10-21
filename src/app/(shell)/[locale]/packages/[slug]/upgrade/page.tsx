import { serverRead } from '@/lib/api/server';
import { pageTitle, serverT } from '@/lib/i18n/server';
import { localeParam } from '@/lib/site/locale-param';
import Upgrades from '@/views/shop/upgrades';

type Props = { params: Promise<{ locale: string; slug: string }> };
type UpgradesProps = Parameters<typeof Upgrades>[0];

async function load({ params }: Props) {
  const [locale, { slug }] = await Promise.all([localeParam(params), params]);
  const data = await serverRead<Omit<UpgradesProps, 'locale'>>(
    `/${locale}/packages/${encodeURIComponent(slug)}/upgrade`,
    { locale },
  );

  return { locale, data };
}

export async function generateMetadata(props: Props) {
  const { locale, data } = await load(props);

  return {
    title: {
      absolute: pageTitle(
        serverT(locale)('store.upgrades.title', { name: data.program.label }),
      ),
    },
    robots: { index: false, follow: false },
  };
}

export default async function Page(props: Props) {
  const { locale, data } = await load(props);

  return <Upgrades {...data} locale={locale} />;
}
