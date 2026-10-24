import { redirect } from 'next/navigation';

import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { Material, MaterialCategory } from '@/features/miti/types';
import { MitiMaterialCategory } from '@/views/office/miti/materials';

import { idOf } from '../../section';

type Props = { params: Promise<{ category: string }> };

export const generateMetadata = () => privateMetadata('miti.materials.title');

export default async function Page({ params }: Props) {
  const categoryId = idOf((await params).category);
  const data = await serverRead<{ category: MaterialCategory; materials: Material[] }>(`/miti/material-categories/${categoryId}`);

  if (data.category.id !== categoryId) {
    redirect(`/office/miti/materials/${data.category.id}`);
  }

  return <MitiMaterialCategory category={data.category} materials={data.materials} />;
}
