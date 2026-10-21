import 'server-only';

import { serverRead } from '@/lib/api/server';

type Category = { id: number; name: string; is_active: boolean };

/** Categories offered by the product form. */
export async function productCategories(): Promise<Category[]> {
  const { categories } = await serverRead<{ categories: Category[] }>(
    '/admin/categories',
  );

  return categories.map(({ id, name, is_active }) => ({ id, name, is_active }));
}
