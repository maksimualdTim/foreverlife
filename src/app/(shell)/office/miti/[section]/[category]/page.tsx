import { redirect } from 'next/navigation';

import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { MitiCategory, MitiVideo } from '@/features/miti/types';
import { MitiCategoryPage } from '@/views/office/miti/learning';

import { idOf, sectionOf } from '../../section';

type Props = { params: Promise<{ section: string; category: string }> };

export const generateMetadata = async ({ params }: Props) => privateMetadata(`miti.${sectionOf((await params).section)}.title`);

export default async function Page({ params }: Props) {
  const { section: rawSection, category: rawCategory } = await params;
  const section = sectionOf(rawSection);
  const categoryId = idOf(rawCategory);
  const data = await serverRead<{ category: MitiCategory; videos: MitiVideo[] }>(`/miti/${section}/categories/${categoryId}`);

  // Another language version was requested: show its address.
  if (data.category.id !== categoryId) {
    redirect(`/office/miti/${section}/${data.category.id}`);
  }

  return <MitiCategoryPage category={data.category} videos={data.videos} />;
}
