import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { MaterialCategory } from '@/features/miti/types';
import { MitiMaterials } from '@/views/office/miti/materials';

export const generateMetadata = () => privateMetadata('miti.materials.title');

export default async function Page() {
  const { categories } = await serverRead<{ categories: MaterialCategory[] }>('/miti/material-categories');

  return <MitiMaterials categories={categories} />;
}
