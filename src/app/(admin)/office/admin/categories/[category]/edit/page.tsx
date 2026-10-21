import { notFound } from 'next/navigation';

import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import CategoryForm from '@/views/admin/categories/form';

type Props = { params: Promise<{ category: string }> };
type Category = NonNullable<Parameters<typeof CategoryForm>[0]['category']>;

export const generateMetadata = () => privateMetadata('shop.categories.edit');

export default async function Page({ params }: Props) {
  const { category: id } = await params;

  if (!/^\d+$/.test(id)) {
    notFound();
  }

  const { category } = await serverRead<{ category: Category }>(
    `/admin/categories/${id}`,
  );

  return (
    <CategoryForm
      key={category.id}
      category={category}
      saveUrl={`admin/categories/${id}`}
      indexUrl="/office/admin/categories"
    />
  );
}
