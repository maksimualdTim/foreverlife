import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { MitiCategory } from '@/features/miti/types';
import { MitiSectionPage } from '@/views/office/miti/learning';

import { sectionOf } from '../section';

type Props = { params: Promise<{ section: string }> };

export const generateMetadata = async ({ params }: Props) => privateMetadata(`miti.${sectionOf((await params).section)}.title`);

export default async function Page({ params }: Props) {
  const section = sectionOf((await params).section);
  const { categories } = await serverRead<{ categories: MitiCategory[] }>(`/miti/${section}/categories`);

  return <MitiSectionPage section={section} categories={categories} />;
}
