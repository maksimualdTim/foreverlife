'use client';

import Link from '@/components/link';
import { useRouter } from 'next/navigation';
import { ExternalLink, Package, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { buttonClass } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { AdminPageHeader, Panel } from '@/features/admin/components/panel';
import { useFormatters } from '@/lib/format';

import type { RegionValues } from './types';

type Props = {
  products: {
    data: {
      id: number;
      name: string;
      category: string;
      image: string;
      regions: Record<'uz' | 'kk', RegionValues>;
      edit_url: string;
      public_url: string;
    }[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
  };
  createUrl: string;
};

export default function ProductsPage({ products, createUrl }: Props) {
  const router = useRouter();
  const { t } = useTranslation();
  const { units, points } = useFormatters();

  return (
    <>
      <AdminPageHeader
        title={t('shop.products')}
        description={t('shop.description')}
        actions={
          <Link href={createUrl} className={buttonClass()}>
            <Plus aria-hidden="true" size={20} />
            {t('shop.create')}
          </Link>
        }
      />
      <Panel padding="none" className="overflow-x-auto">
        <table className="w-full text-left text-[15px]">
          <thead className="border-b border-line bg-canvas text-sm text-muted">
            <tr>
              <th scope="col" className="p-4 font-bold">
                {t('shop.product')}
              </th>
              <th scope="col" className="p-4 font-bold">
                {t('shell.regions.UZ')}
              </th>
              <th scope="col" className="p-4 font-bold">
                {t('shell.regions.KZ')}
              </th>
              <th scope="col" className="p-4 font-bold">
                <span className="sr-only">{t('shop.actions')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {products.data.map((product) => (
              <tr
                key={product.id}
                className="cursor-pointer border-b border-line transition-colors last:border-0 focus-within:bg-lavender-soft hover:bg-lavender-soft"
                onClick={(event) => {
                  if (!(event.target as HTMLElement).closest('a,button,input'))
                    router.push(product.edit_url);
                }}
              >
                <td className="p-4">
                  <div className="flex min-w-48 items-center gap-3">
                    <img
                      src={product.image}
                      alt=""
                      className="h-16 w-12 rounded-lg object-cover"
                    />
                    <div>
                      <Link
                        href={product.edit_url}
                        className="font-bold text-ink hover:text-primary"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1 text-sm text-muted">
                        {product.category}
                      </p>
                    </div>
                  </div>
                </td>
                {(['uz', 'kk'] as const).map((region) => (
                  <td
                    key={region}
                    className="p-4 whitespace-nowrap tabular-nums"
                  >
                    <p className="font-bold text-ink">
                      {units(String(product.regions[region]?.price ?? '0'))}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {points(product.regions[region]?.pv ?? 0)} ·{' '}
                      {t('shop.stock')}: {product.regions[region]?.stock ?? 0}
                    </p>
                  </td>
                ))}
                <td className="p-4">
                  <div className="flex items-center gap-1">
                    <Link
                      href={product.edit_url}
                      className={buttonClass({
                        variant: 'secondary',
                        size: 'sm',
                      })}
                    >
                      {t('shop.edit')}
                    </Link>
                    <a
                      href={product.public_url}
                      className={buttonClass({ variant: 'ghost', size: 'sm' })}
                    >
                      <ExternalLink aria-hidden="true" size={18} />
                      <span className="sr-only">
                        {t('shop.view')} · {product.name}
                      </span>
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.data.length === 0 && (
          <EmptyState icon={Package} title={t('shop.empty')} />
        )}
      </Panel>
      {products.last_page > 1 && (
        <nav
          aria-label={t('shop.pagination')}
          className="mt-5 flex items-center justify-center gap-4 text-[15px]"
        >
          {products.prev_page_url && (
            <Link
              href={products.prev_page_url}
              className={buttonClass({ variant: 'secondary', size: 'sm' })}
            >
              {t('shop.previous')}
            </Link>
          )}
          <span className="text-muted tabular-nums">
            {products.current_page} / {products.last_page}
          </span>
          {products.next_page_url && (
            <Link
              href={products.next_page_url}
              className={buttonClass({ variant: 'secondary', size: 'sm' })}
            >
              {t('shop.next')}
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
