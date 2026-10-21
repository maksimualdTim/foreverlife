'use client';

import { useState } from 'react';

import { ChevronDown, Citrus, Flower2, Trees } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Seo } from '@/components/seo';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/components/ui/cn';
import { IconTile } from '@/components/ui/icon-tile';
import { BackLink, SectionTitle } from '@/components/ui/typography';
import { FavoriteButton } from '@/features/shop/components/favorite-button';
import {
  AddToCartButton,
  LocalPrice,
  ProductCard,
} from '@/features/shop/components/product-card';
import { ProductGallery } from '@/features/shop/components/product-gallery';
import { QuantityStepper } from '@/features/shop/components/quantity-stepper';
import { RegionSelect } from '@/features/shop/components/region-select';
import { RichText } from '@/features/shop/components/rich-text';
import type {
  ProductCardData,
  ProductDetailsData,
  ProductSection,
  PublicShopPageProps,
} from '@/features/shop/types';
import { useFormatters } from '@/lib/format';
import { CartLink } from '@/layouts/app-shell/site-header';

type Props = PublicShopPageProps & {
  product: ProductDetailsData;
  related: ProductCardData[];
};

const noteIcons = [Citrus, Flower2, Trees];

/** Notes pyramid (and other «Label: value» sections) as rows. */
function NotesCard({ section }: { section: ProductSection }) {
  return (
    <Card padding="sm" as="section">
      <h2 className="sr-only">{section.title}</h2>
      <dl className="divide-y divide-line">
        {section.rows?.map((row, index) => (
          <div
            key={row.label}
            className="flex items-center gap-4 py-3 first:pt-1 last:pb-1"
          >
            <IconTile icon={noteIcons[index % noteIcons.length]} />
            <div className="min-w-0">
              <dt className="text-[17px] font-bold text-ink">{row.label}</dt>
              <dd className="text-[15px] text-muted">{row.value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </Card>
  );
}

/** Every other detail section as a native disclosure (keyboard and screen-reader friendly). */
function DetailSection({ section }: { section: ProductSection }) {
  return (
    <details className="group border-b border-line last:border-0">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-[17px] font-bold text-ink marker:content-none hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-vivid [&::-webkit-details-marker]:hidden">
        {section.title}
        <ChevronDown
          aria-hidden="true"
          size={20}
          strokeWidth={2}
          className="shrink-0 text-primary transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <div className="px-5 pb-5">
        {section.rows !== null ? (
          <dl className="grid gap-2">
            {section.rows.map((row) => (
              <div key={row.label} className="flex flex-wrap gap-x-2">
                <dt className="font-bold text-ink">{row.label}:</dt>
                <dd className="text-default-700">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <RichText html={section.content} />
        )}
      </div>
    </details>
  );
}

/** Quantity and «В корзину»; shown in the sticky panel on desktop and at the end on phones. */
function PurchaseBar({
  product,
  quantity,
  onQuantity,
  className,
}: {
  product: ProductDetailsData;
  quantity: number;
  onQuantity: (value: number) => void;
  className?: string;
}) {
  const canBuy = product.available && product.inStock;

  return (
    <div className={cn('flex flex-wrap items-stretch gap-3', className)}>
      <QuantityStepper
        value={quantity}
        onChange={onQuantity}
        disabled={!canBuy}
        max={Math.max(1, product.stock)}
      />
      <AddToCartButton
        product={product}
        quantity={quantity}
        size="lg"
        className="min-w-48 flex-1"
      />
    </div>
  );
}

/**
 * Product page. Phones follow the mockup (gallery, price, description, notes,
 * quantity and «В корзину»); desktop puts the gallery and details on the left
 * (7 columns) and a sticky price/purchase panel on the right (5 columns).
 */
export default function Product({ product, related, seo, locale }: Props) {
  const { t } = useTranslation();
  const { points } = useFormatters();
  const [quantity, setQuantity] = useState(1);
  const notes = product.sections.filter((section) => section.notes);
  const details = product.sections.filter((section) => !section.notes);
  const canBuy = product.available && product.inStock;

  return (
    <>
      <Seo seo={seo} locale={locale} />

      <div className="flex items-start justify-between gap-3">
        <BackLink href={product.category.url}>
          {t('store.product.backTo', { name: product.category.name })}
        </BackLink>
        <CartLink className="-mr-2 lg:hidden" />
      </div>
      <div className="mb-3 flex justify-end lg:hidden">
        <RegionSelect />
      </div>

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-6">
        <div className="lg:col-span-7">
          <ProductGallery images={product.images} name={product.name} />
        </div>

        <div className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
          <div className="flex flex-col gap-4 lg:sticky lg:top-24">
            <div className="hidden justify-end lg:flex">
              <RegionSelect />
            </div>
            <Card padding="md" className="lg:p-8">
              <div className="flex items-start justify-between gap-3">
                <h1 className="min-w-0 text-[2rem] leading-[1.1] font-extrabold tracking-[-0.02em] break-words text-ink sm:text-[2.5rem]">
                  {product.name}
                </h1>
                <FavoriteButton
                  payload={{ type: 'product_purchase', product_id: product.id }}
                  favorited={product.favorited}
                  name={product.name}
                />
              </div>
              {product.subtitle && (
                <p className="mt-1 text-lg text-muted">{product.subtitle}</p>
              )}
              <div className="mt-3 flex flex-wrap items-end justify-between gap-3 lg:mt-6">
                <LocalPrice
                  value={product.price}
                  className="text-[1.75rem] leading-none font-extrabold text-ink sm:text-[2rem]"
                />
                {product.points !== null && (
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-sm text-muted">
                      {t('store.product.perUnit')}
                    </span>
                    <Badge>{points(product.points)}</Badge>
                  </div>
                )}
              </div>
              {!canBuy && (
                <Badge tone="danger" className="mt-4">
                  {product.available
                    ? t('store.product.outOfStock')
                    : t('store.product.notInRegion')}
                </Badge>
              )}
              <div className="mt-6 hidden lg:block">
                <PurchaseBar
                  product={product}
                  quantity={quantity}
                  onQuantity={setQuantity}
                />
              </div>
            </Card>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4 lg:col-span-7 lg:gap-6">
          {product.description !== '' && (
            <Card padding="md" as="section" aria-labelledby="about-title">
              <h2
                id="about-title"
                className="mb-2 text-xl font-extrabold text-ink"
              >
                {t('store.product.about')}
              </h2>
              <RichText html={product.description} />
            </Card>
          )}

          {notes.map((section) => (
            <NotesCard key={section.title} section={section} />
          ))}

          <div className="lg:hidden">
            <PurchaseBar
              product={product}
              quantity={quantity}
              onQuantity={setQuantity}
            />
          </div>

          {details.length > 0 && (
            <Card padding="none" as="section" aria-labelledby="details-title">
              <h2
                id="details-title"
                className="px-5 pt-5 pb-1 text-xl font-extrabold text-ink"
              >
                {t('store.product.details')}
              </h2>
              {details.map((section, index) => (
                <DetailSection
                  key={`${section.title}-${index}`}
                  section={section}
                />
              ))}
            </Card>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-10 lg:mt-16">
          <SectionTitle id="related-title">
            {t('store.product.related')}
          </SectionTitle>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 xl:gap-5">
            {related.map((item) => (
              <li key={item.id}>
                <ProductCard product={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
