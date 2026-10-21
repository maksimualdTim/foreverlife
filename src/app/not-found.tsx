import type { Metadata } from 'next';

import AppShell from '@/layouts/app-shell/app-shell';
import { getSession } from '@/lib/api/server';
import { notFoundProps } from '@/lib/site/pages';
import NotFound from '@/views/site/not-found';

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSession();

  return { title: { absolute: notFoundProps(locale).seo.title } };
}

export default async function RootNotFound() {
  const { locale } = await getSession();

  return (
    <AppShell>
      <NotFound
        {...(notFoundProps(locale) as unknown as Parameters<
          typeof NotFound
        >[0])}
      />
    </AppShell>
  );
}
