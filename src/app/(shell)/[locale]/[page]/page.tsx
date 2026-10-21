import type { ComponentType } from 'react';

import { notFound } from 'next/navigation';

import { seoMetadata } from '@/lib/seo';
import { isSitePage, type SitePage } from '@/lib/site/content';
import { localeParam } from '@/lib/site/locale-param';
import { sitePageProps } from '@/lib/site/pages';
import About from '@/views/site/about';
import Blog from '@/views/site/blog';
import Contacts from '@/views/site/contacts';
import Parfume from '@/views/site/parfume';
import SelfCare from '@/views/site/self-care';
import Team from '@/views/site/team';

type Props = { params: Promise<{ locale: string; page: string }> };

const views: Record<SitePage, ComponentType<never>> = {
  about: About,
  team: Team,
  parfume: Parfume,
  'self-care': SelfCare,
  blog: Blog,
  contacts: Contacts,
};

async function load(params: Props['params']) {
  const locale = await localeParam(params);
  const { page } = await params;

  if (!isSitePage(page)) {
    notFound();
  }

  return { page, props: (await sitePageProps(locale, page))! };
}

export async function generateMetadata({ params }: Props) {
  const { props } = await load(params);

  return seoMetadata(props.seo, props.locale);
}

export default async function Page({ params }: Props) {
  const { page, props } = await load(params);
  const View = views[page] as ComponentType<Record<string, unknown>>;

  return <View {...(props as Record<string, unknown>)} />;
}
