'use client';

import { useState } from 'react';

import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { Seo } from '@/components/seo';
import { EmptyState } from '@/components/ui/empty-state';
import { SearchField } from '@/components/ui/search-field';
import { SectionTitle } from '@/components/ui/typography';
import { CategoryTile } from '@/features/shop/components/category-tile';
import { ProgramCard } from '@/features/shop/components/program-card';
import { ShopTitle } from '@/features/shop/components/shop-title';
import type {
  CategoryTileData,
  ProgramData,
  PublicShopPageProps,
} from '@/features/shop/types';
import { useShopUrls } from '@/features/shop/use-shop';

type Props = PublicShopPageProps & {
  programs: ProgramData[];
  categories: CategoryTileData[];
};

/** «Магазин»: activity programs, product search and categories. */
export default function Catalog({ programs, categories, seo, locale }: Props) {
  const { t } = useTranslation();
  const urls = useShopUrls();
  const router = useRouter();
  const [query, setQuery] = useState('');

  return (
    <>
      <Seo seo={seo} locale={locale} />

      <ShopTitle>{t('store.title')}</ShopTitle>

      {programs.length > 0 && (
        <section
          aria-labelledby="programs-title"
          className="mb-8 sm:mb-10 lg:mb-14"
        >
          <SectionTitle id="programs-title">
            {t('store.programs.title')}
          </SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:gap-6">
            {programs.map((program) => (
              <ProgramCard key={program.code} program={program} />
            ))}
          </div>
          <p className="mt-3 text-center text-sm text-muted">
            {t('store.programs.note')}
          </p>
        </section>
      )}

      <section aria-labelledby="categories-title">
        <SectionTitle id="categories-title">
          {t('store.categories.title')}
        </SectionTitle>
        <form
          role="search"
          className="mb-4 lg:mb-6 lg:max-w-xl"
          onSubmit={(event) => {
            event.preventDefault();
            if (query.trim() !== '') {
              router.push(
                `${urls.catalog}?${new URLSearchParams({ q: query.trim() })}`,
              );
            }
          }}
        >
          <SearchField
            label={t('store.categories.search')}
            name="q"
            value={query}
            maxLength={120}
            enterKeyHint="search"
            onChange={(event) => setQuery(event.target.value)}
          />
        </form>
        {categories.length === 0 ? (
          <EmptyState title={t('store.categories.empty')} />
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] lg:gap-6">
            {categories.map((category, index) => (
              <li key={category.slug}>
                <CategoryTile category={category} eager={index < 2} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
