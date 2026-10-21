import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import CategoriesIndex from '@/views/admin/categories/index';

type Categories = Parameters<typeof CategoriesIndex>[0]['categories'];

export const generateMetadata = () => privateMetadata('shop.categories.title');

export default async function Page() {
  const { categories } = await serverRead<{ categories: Categories }>(
    '/admin/categories',
  );

  return (
    <CategoriesIndex
      categories={categories.map((category) => ({
        ...category,
        edit_url: `/office/admin/categories/${category.id}/edit`,
      }))}
      createUrl="/office/admin/categories/create"
    />
  );
}
