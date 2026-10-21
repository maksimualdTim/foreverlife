'use client';

import { useEffect, useRef, useState } from 'react';

import { useRouter } from 'next/navigation';
import { SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Seo } from '@/components/seo';
import { Button } from '@/components/ui/button';
import { EmptyState, Skeleton } from '@/components/ui/empty-state';
import { SearchField } from '@/components/ui/search-field';
import { ProductCard } from '@/features/shop/components/product-card';
import { RegionSelect } from '@/features/shop/components/region-select';
import { ShopTitle } from '@/features/shop/components/shop-title';
import type {
  CursorPage,
  ProductCardData,
  PublicShopPageProps,
} from '@/features/shop/types';
import { useShopUrls } from '@/features/shop/use-shop';
import { api } from '@/lib/api/client';

type Props = PublicShopPageProps & {
  category: { slug: string; name: string; url: string } | null;
  query: string;
  products: CursorPage<ProductCardData>;
};

/** A category (or search results): search and an endless product grid. */
export default function Category({
  category,
  query,
  products,
  seo,
  locale,
}: Props) {
  const { t } = useTranslation();
  const urls = useShopUrls();
  const router = useRouter();
  const [search, setSearch] = useState(query);
  const listUrl = category?.url ?? urls.catalog;
  const { items, loading, sentinel } = useEndlessProducts(
    products,
    category?.slug ?? null,
    query,
  );

  const submit = (value: string) =>
    router.push(
      value === ''
        ? listUrl
        : `${listUrl}?${new URLSearchParams({ q: value })}`,
    );

  return (
    <>
      <Seo seo={seo} locale={locale} />

      <ShopTitle
        back={{ href: urls.catalog, label: t('store.backToShop') }}
        aside={<RegionSelect />}
        subtitle={
          category === null
            ? t('store.category.resultsFor', { query })
            : undefined
        }
      >
        {category?.name ?? t('store.category.results')}
      </ShopTitle>

      <form
        role="search"
        className="mb-5"
        onSubmit={(event) => {
          event.preventDefault();
          submit(search.trim());
        }}
      >
        <SearchField
          label={
            category === null
              ? t('store.categories.search')
              : t('store.category.search', { name: category.name })
          }
          name="q"
          value={search}
          maxLength={120}
          enterKeyHint="search"
          onChange={(event) => setSearch(event.target.value)}
        />
      </form>

      {products.data.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={
            query === ''
              ? t('store.category.emptyCategory')
              : t('store.category.empty')
          }
          description={query === '' ? undefined : t('store.category.emptyHint')}
          action={
            query === '' ? undefined : (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch('');
                  submit('');
                }}
              >
                {t('store.category.clear')}
              </Button>
            )
          }
        />
      ) : (
        <section aria-label={t('store.category.products')}>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 xl:gap-5">
            {items.map((product, index) => (
              <li key={product.id}>
                <ProductCard
                  product={product}
                  eager={index < 2}
                  headingLevel="h2"
                />
              </li>
            ))}
          </ul>
          <div ref={sentinel} aria-hidden="true" />
          {loading && (
            <div
              role="status"
              className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 xl:gap-5"
            >
              <span className="sr-only">{t('store.loading')}</span>
              {[0, 1].map((index) => (
                <Skeleton key={index} className="h-80 rounded-card" />
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}

type ProductPage = CursorPage<ProductCardData> & {
  next_cursor?: string | null;
};

/** Loads the next cursor page when the end of the grid comes within 600 px. */
function useEndlessProducts(
  first: ProductPage,
  category: string | null,
  query: string,
) {
  const [items, setItems] = useState(first.data);
  const [cursor, setCursor] = useState(first.next_cursor ?? null);
  const [loading, setLoading] = useState(false);
  const [seen, setSeen] = useState(first);
  const sentinel = useRef<HTMLDivElement | null>(null);

  if (seen !== first) {
    setSeen(first);
    setItems(first.data);
    setCursor(first.next_cursor ?? null);
  }

  useEffect(() => {
    const node = sentinel.current;

    if (!node || cursor === null || loading) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          return;
        }

        observer.disconnect();
        setLoading(true);
        api
          .get<{ products: ProductPage }>('catalog/products', {
            category,
            q: query,
            cursor,
          })
          .then(({ products }) => {
            setItems((current) => {
              const known = new Set(current.map((item) => item.id));

              return [
                ...current,
                ...products.data.filter((item) => !known.has(item.id)),
              ];
            });
            setCursor(products.next_cursor ?? null);
          })
          .catch(() => setCursor(null))
          .finally(() => setLoading(false));
      },
      { rootMargin: '600px 0px' },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [category, cursor, loading, query]);

  return { items, loading, sentinel };
}
