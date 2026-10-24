import { redirect } from 'next/navigation';

import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { MitiCategory, MitiVideo } from '@/features/miti/types';
import { MitiPlayerPage } from '@/views/office/miti/learning';

import { idOf, sectionOf } from '../../../../section';

type Props = { params: Promise<{ section: string; category: string; video: string }> };

export const generateMetadata = async ({ params }: Props) => privateMetadata(`miti.${sectionOf((await params).section)}.title`);

export default async function Page({ params }: Props) {
  const { section: rawSection, category: rawCategory, video: rawVideo } = await params;
  const section = sectionOf(rawSection);
  const categoryId = idOf(rawCategory);
  const videoId = idOf(rawVideo);
  const data = await serverRead<{ category: MitiCategory; videos: MitiVideo[] }>(`/miti/${section}/categories/${categoryId}`);

  if (data.category.id !== categoryId) {
    redirect(`/office/miti/${section}/${data.category.id}/videos/${videoId}`);
  }

  return <MitiPlayerPage category={data.category} videos={data.videos} videoId={videoId} />;
}
