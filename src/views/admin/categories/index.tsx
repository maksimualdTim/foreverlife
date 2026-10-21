'use client';

import Link from '@/components/link';
import { ExternalLink, ImageOff, LayoutGrid, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { buttonClass } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { AdminPageHeader, Panel } from '@/features/admin/components/panel';

import type { AdminCategory } from './types';

type Props = {
  categories: Array<
    AdminCategory & {
      edit_url: string;
      public_url: string;
      cover_url: string | null;
    }
  >;
  createUrl: string;
};

/** Shop categories in display order. */
export default function CategoriesIndex({ categories, createUrl }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <AdminPageHeader
        title={t('shop.categories.title')}
        description={t('shop.categories.description')}
        actions={
          <Link href={createUrl} className={buttonClass()}>
            <Plus aria-hidden="true" size={20} />
            {t('shop.categories.create')}
          </Link>
        }
      />

      {categories.length === 0 ? (
        <Panel>
          <EmptyState icon={LayoutGrid} title={t('shop.categories.empty')} />
        </Panel>
      ) : (
        <Panel
          padding="none"
          as="section"
          aria-label={t('shop.categories.title')}
        >
          <ul className="divide-y divide-line">
            {categories.map((category) => (
              <li
                key={category.id}
                className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap sm:px-5"
              >
                <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-lavender-soft">
                  {(category.image_url ?? category.cover_url) ? (
                    <img
                      src={category.image_url ?? category.cover_url ?? ''}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    <ImageOff
                      aria-hidden="true"
                      size={22}
                      className="text-primary/40"
                    />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={category.edit_url}
                    className="text-[17px] font-bold text-ink hover:text-primary"
                  >
                    {category.name}
                  </Link>
                  <p className="mt-0.5 text-sm text-muted">
                    /{category.slug} ·{' '}
                    {t('shop.categories.products', {
                      count: category.products_count,
                    })}{' '}
                    · {t('shop.categories.sortOrder')}: {category.sort_order}
                  </p>
                </div>
                <Badge
                  tone={category.is_active ? 'success' : 'muted'}
                  size="sm"
                >
                  {category.is_active
                    ? t('shop.categories.shown')
                    : t('shop.categories.hidden')}
                </Badge>
                <div className="flex items-center gap-1">
                  <Link
                    href={category.edit_url}
                    className={buttonClass({
                      variant: 'secondary',
                      size: 'sm',
                    })}
                  >
                    {t('commerce.edit')}
                    <span className="sr-only"> · {category.name}</span>
                  </Link>
                  {category.is_active && (
                    <a
                      href={category.public_url}
                      className={buttonClass({ variant: 'ghost', size: 'sm' })}
                    >
                      <ExternalLink aria-hidden="true" size={18} />
                      <span className="sr-only">
                        {t('shop.categories.view')} · {category.name}
                      </span>
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
