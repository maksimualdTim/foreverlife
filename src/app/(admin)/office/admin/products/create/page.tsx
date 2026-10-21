import { productCategories } from '@/lib/api/admin';
import { privateMetadata } from '@/lib/metadata';
import ProductFormPage from '@/views/admin/products/form';

export const generateMetadata = () => privateMetadata('shop.create');

export default async function Page() {
  return (
    <ProductFormPage
      product={null}
      categories={await productCategories()}
      saveUrl="admin/products"
      indexUrl="/office/admin/products"
    />
  );
}
