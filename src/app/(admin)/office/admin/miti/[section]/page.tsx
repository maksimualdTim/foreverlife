import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import MitiCategoriesAdmin, { type AdminVideoCategory } from '@/views/admin/miti/categories';

import { languageOf, type SearchParams, sectionOf } from '../lib';

type Props = { params: Promise<{ section: string }>; searchParams: SearchParams };

export const generateMetadata = async ({ params }: Props) =>
  privateMetadata(`miti.admin.${sectionOf((await params).section)}.categoriesTitle`);

export default async function Page({ params, searchParams }: Props) {
  const section = sectionOf((await params).section);
  const search = await searchParams;
  const { categories } = await serverRead<{ categories: AdminVideoCategory[] }>(
    `/admin/miti/${section}/categories${forwardQuery(search, ['language'])}`,
  );

  return <MitiCategoriesAdmin section={section} categories={categories} language={languageOf(search.language)} />;
}
