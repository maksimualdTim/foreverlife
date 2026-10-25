import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { Paginated } from '@/features/miti/types';
import MitiMaterialsAdmin, { type AdminMaterial, type AdminMaterialCategory } from '@/views/admin/miti/materials';

import { type SearchParams, single } from '../lib';

export const generateMetadata = () => privateMetadata('miti.admin.materials.title');

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const search = await searchParams;
  const [{ categories }, { materials }] = await Promise.all([
    serverRead<{ categories: AdminMaterialCategory[] }>('/admin/miti/material-categories'),
    serverRead<{ materials: Paginated<AdminMaterial> }>(`/admin/miti/materials${forwardQuery(search, ['category_id', 'page'])}`),
  ]);
  const categoryId = Number(single(search.category_id)) || null;

  return <MitiMaterialsAdmin categories={categories} materials={materials} categoryId={categoryId} />;
}
