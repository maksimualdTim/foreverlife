'use client';

import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import Link from '@/components/link';
import { ButtonLink, buttonClass } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { BackLink, PageTitle } from '@/components/ui/typography';
import { FavoriteButton } from '@/features/shop/components/favorite-button';
import { ProductCard } from '@/features/shop/components/product-card';
import { ProgramCard } from '@/features/shop/components/program-card';
import type {
  ProductCardData,
  ProgramData,
  ShopPageProps,
} from '@/features/shop/types';
import { useShopUrls } from '@/features/shop/use-shop';

type FavoriteCard =
  ({ kind: 'product' } & ProductCardData) | ({ kind: 'program' } & ProgramData);

type Props = ShopPageProps & {
  cards: FavoriteCard[];
  pagination: {
    previous: string | null;
    next: string | null;
    current: number;
    last: number;
  };
};

/** Saved products and programs. */
export default function Favorites({ cards, pagination }: Props) {
  const { t } = useTranslation();
  const urls = useShopUrls();

  return (
    <>
      <BackLink href={urls.catalog}>{t('store.backToShop')}</BackLink>
      <PageTitle>{t('store.favorites.title')}</PageTitle>

      {cards.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={t('store.favorites.empty')}
          action={
            <ButtonLink href={urls.catalog} className="mt-2">
              {t('store.cart.toShop')}
            </ButtonLink>
          }
        />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 xl:gap-5">
          {cards.map((card) => (
            <li key={`${card.kind}-${card.id}`} className="relative">
              {card.kind === 'product' ? (
                <>
                  <ProductCard product={card} headingLevel="h2" />
                  <FavoriteButton
                    payload={{ type: 'product_purchase', product_id: card.id }}
                    favorited
                    name={card.name}
                    className="absolute top-4 right-4"
                  />
                </>
              ) : (
                <>
                  <ProgramCard program={card} />
                  <FavoriteButton
                    payload={{ type: 'package_purchase', package_id: card.id }}
                    favorited
                    name={card.label}
                    className="absolute top-3 right-3"
                  />
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {pagination.last > 1 && (
        <nav
          aria-label={t('store.favorites.title')}
          className="mt-8 flex items-center justify-center gap-4"
        >
          {pagination.previous && (
            <Link
              href={pagination.previous}
              className={buttonClass({ variant: 'secondary', size: 'sm' })}
            >
              {t('shop.previous')}
            </Link>
          )}
          <span className="text-[15px] text-muted">
            {pagination.current} / {pagination.last}
          </span>
          {pagination.next && (
            <Link
              href={pagination.next}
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
