import { notFound } from 'next/navigation';

import type { Package } from '@/features/commerce/types';
import { getSession, serverRead } from '@/lib/api/server';
import { pageTitle, serverT } from '@/lib/i18n/server';
import PackageForm from '@/views/admin/packages/form';

type Props = { params: Promise<{ package: string }> };

async function load(params: Props['params']) {
  const { package: id } = await params;

  if (!/^\d+$/.test(id)) {
    notFound();
  }

  return serverRead<{ package: Package }>(`/admin/packages/${id}`);
}

export async function generateMetadata({ params }: Props) {
  const [{ package: pkg }, { locale }] = await Promise.all([
    load(params),
    getSession(),
  ]);
  const label = (pkg.code ?? pkg.program).toUpperCase();

  return {
    title: {
      absolute: pageTitle(
        `${serverT(locale)('commerce.programsAdmin.title')} · ${label}`,
      ),
    },
  };
}

export default async function Page({ params }: Props) {
  const { package: pkg } = await load(params);

  return <PackageForm key={pkg.id} package={pkg} />;
}
