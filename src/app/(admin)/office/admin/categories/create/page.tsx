import { privateMetadata } from '@/lib/metadata';
import CategoryForm from '@/views/admin/categories/form';

export const generateMetadata = () => privateMetadata('shop.categories.create');

export default function Page() {
  return (
    <CategoryForm
      category={null}
      saveUrl="admin/categories"
      indexUrl="/office/admin/categories"
    />
  );
}
