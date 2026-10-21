import Link from '@/components/link';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { useFormatters } from '@/lib/format';

import type { ProductCardData } from '../types';
import { useAddToCart } from '../use-shop';
import { BagPlusIcon } from './icons';
import { ShopImg } from './shop-image';

/** Price in the visitor's currency, or «Цена уточняется». */
export function LocalPrice({
  value,
  className,
}: {
  value: string | null;
  className?: string;
}) {
  const { t } = useTranslation();
  const { local } = useFormatters();

  return (
    <span className={cn('tabular-nums', className)}>
      {value === null ? t('store.priceUnavailable') : local(value)}
    </span>
  );
}

/**
 * «В корзину» for one product: disabled when the product is not offered in
 * the visitor's market, out of stock, or the account cannot shop.
 */
export function AddToCartButton({
  product,
  quantity = 1,
  size = 'md',
  className,
}: {
  product: Pick<
    ProductCardData,
    'id' | 'name' | 'available' | 'inStock' | 'price'
  >;
  quantity?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const { t } = useTranslation();
  const { add, pending, added, error, shopper } = useAddToCart();
  const blocked = !product.available
    ? t('store.product.notInRegion')
    : !product.inStock
      ? t('store.product.outOfStock')
      : shopper === 'staff'
        ? t('store.staffOnly')
        : product.price === null
          ? t('store.priceUnavailable')
          : null;

  return (
    <div className={className}>
      <Button
        block
        size={size}
        disabled={blocked !== null || pending}
        aria-label={
          blocked ?? t('store.product.addToCartNamed', { name: product.name })
        }
        onClick={() =>
          add({ type: 'product_purchase', product_id: product.id, quantity })
        }
        icon={
          added ? (
            <Check aria-hidden="true" size={20} strokeWidth={2} />
          ) : (
            <BagPlusIcon />
          )
        }
      >
        <span className="truncate">
          {blocked ??
            (added ? t('store.product.added') : t('store.product.addToCart'))}
        </span>
      </Button>
      <p aria-live="polite" className="sr-only">
        {added ? t('store.product.added') : ''}
      </p>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function ProductCard({
  product,
  eager = false,
  headingLevel = 'h3',
}: {
  product: ProductCardData;
  eager?: boolean;
  headingLevel?: 'h2' | 'h3';
}) {
  const { points } = useFormatters();
  const Heading = headingLevel;

  return (
    <article className="flex h-full flex-col rounded-card border border-line bg-surface p-2 transition-shadow hover:shadow-card">
      <Link
        href={product.url}
        tabIndex={-1}
        aria-hidden="true"
        className="block aspect-square overflow-hidden rounded-[0.95rem] bg-lavender-soft"
      >
        <ShopImg
          image={product.image}
          alt=""
          eager={eager}
          sizes="(min-width: 1024px) 270px, (min-width: 640px) 33vw, 50vw"
          className="transition-transform duration-300 hover:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:scale-100"
        />
      </Link>
      <div className="flex flex-1 flex-col px-1.5 pt-3 pb-1 sm:px-2">
        <Heading className="line-clamp-2 text-[17px] leading-snug font-extrabold text-ink sm:text-lg">
          <Link
            href={product.url}
            className="rounded-sm hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-vivid"
          >
            {product.name}
          </Link>
        </Heading>
        {product.subtitle && (
          <p className="mt-1 line-clamp-2 text-sm text-muted sm:text-[15px]">
            {product.subtitle}
          </p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-3">
          <LocalPrice
            value={product.price}
            className="text-[15px] font-extrabold whitespace-nowrap text-ink sm:text-lg"
          />
          {product.points !== null && (
            <Badge size="sm" className="sm:px-2.5 sm:py-1 sm:text-sm">
              {points(product.points)}
            </Badge>
          )}
        </div>
        <AddToCartButton product={product} size="sm" className="mt-3" />
      </div>
    </article>
  );
}
