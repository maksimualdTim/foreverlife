import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

import { useFavorite } from '../use-shop';

type Payload =
  | { type: 'product_purchase'; product_id: number }
  | { type: 'package_purchase'; package_id: number };

/** Heart toggle; guests are asked to sign in and the item is saved after. */
export function FavoriteButton({
  payload,
  favorited,
  name,
  className,
}: {
  payload: Payload;
  favorited: boolean;
  name: string;
  className?: string;
}) {
  const { t } = useTranslation();
  const favorite = useFavorite(payload, favorited);

  if (favorite.shopper === 'staff') {
    return null;
  }

  return (
    <button
      type="button"
      aria-pressed={favorite.favorited}
      disabled={favorite.pending}
      onClick={favorite.toggle}
      title={t(
        favorite.favorited
          ? 'store.product.unfavorite'
          : 'store.product.favorite',
      )}
      className={cn(
        'inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-white text-primary shadow-card transition-colors hover:bg-lavender-soft',
        className,
      )}
    >
      <Heart
        aria-hidden="true"
        size={22}
        strokeWidth={1.75}
        className={cn(favorite.favorited && 'fill-primary')}
      />
      <span className="sr-only">
        {t(
          favorite.favorited
            ? 'store.product.unfavorite'
            : 'store.product.favorite',
        )}{' '}
        · {name}
      </span>
    </button>
  );
}
