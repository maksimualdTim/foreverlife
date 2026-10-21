import { notFound } from 'next/navigation';

import { productCategories } from '@/lib/api/admin';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import ProductFormPage from '@/views/admin/products/form';

type Props = { params: Promise<{ product: string }> };
type Product = NonNullable<Parameters<typeof ProductFormPage>[0]['product']>;

export const generateMetadata = () => privateMetadata('shop.edit');

export default async function Page({ params }: Props) {
  const { product: id } = await params;

  if (!/^\d+$/.test(id)) {
    notFound();
  }

  const [{ product }, categories] = await Promise.all([
    serverRead<{ product: Product }>(`/admin/products/${id}`),
    productCategories(),
  ]);

  return (
    <ProductFormPage
      key={product.id}
      product={product}
      categories={categories}
      saveUrl={`admin/products/${id}`}
      indexUrl="/office/admin/products"
    />
  );
}
