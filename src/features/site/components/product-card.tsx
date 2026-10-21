import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';
import { ShellLink } from '@/layouts/app-shell/shell-link';
import { useFormatters } from '@/lib/format';

import { toPath } from '../paths';
import type { SiteProduct } from '../types';
import { SiteImage } from './site-image';

/** Product teaser: photograph, name, price of the visitor's region. */
export function SiteProductCard({ product }: { product: SiteProduct }) {
  const { t } = useTranslation();
  const { region, unitsAsLocal, points } = useFormatters();
  const offer = product.offers[region.code];
  const hasPrice = offer !== undefined && Number(offer.price) > 0;

  return (
    <article className="group relative flex h-full flex-col gap-4">
      <div className="aspect-square overflow-hidden rounded-[1.25rem] bg-lavender-soft">
        {product.image && (
          <SiteImage
            media={product.image}
            alt={`${product.name}, ${product.subtitle}`}
            sizes="(min-width: 1024px) 380px, 50vw"
            className="size-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.02]"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1">
        <p className="text-sm leading-5 font-medium text-muted">
          {product.category}
        </p>
        <h3 className="text-lg leading-6 font-bold lg:text-xl">
          <ShellLink
            href={toPath(product.url)}
            className="rounded-sm after:absolute after:inset-0 after:content-[''] group-hover:text-primary"
          >
            {product.name}
          </ShellLink>
        </h3>
        <p className="text-sm leading-5 text-default-600">{product.subtitle}</p>
        {(hasPrice || offer?.stock === 0) && (
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {hasPrice && (
              <>
                <span className="text-lg font-extrabold text-ink tabular-nums">
                  {unitsAsLocal(offer.price)}
                </span>
                <span className="text-sm font-bold text-primary">
                  {points(offer.pv)}
                </span>
              </>
            )}
            {offer?.stock === 0 && (
              <span className="text-sm font-medium text-red-700">
                {t('site.outOfStock')}
              </span>
            )}
          </p>
        )}
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: SiteProduct[] }) {
  return (
    <ul
      className={cn(
        'grid grid-cols-2 gap-x-4 gap-y-10 lg:gap-x-8',
        products.length % 3 === 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-4',
      )}
    >
      {products.map((product) => (
        <li key={product.slug}>
          <SiteProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
