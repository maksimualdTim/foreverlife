import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import ProductsPage from '@/views/admin/products/index';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
type Products = Parameters<typeof ProductsPage>[0]['products'];

export const generateMetadata = () => privateMetadata('shop.products');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, ['page']);
  const { products } = await serverRead<{ products: Products }>(
    `/admin/products${query}`,
  );

  return (
    <ProductsPage
      products={{
        ...products,
        data: products.data.map((product) => ({
          ...product,
          edit_url: `/office/admin/products/${product.id}/edit`,
        })),
      }}
      createUrl="/office/admin/products/create"
    />
  );
}
