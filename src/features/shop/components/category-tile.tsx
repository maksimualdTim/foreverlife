import Link from '@/components/link';

import type { CategoryTileData } from '../types';
import { ShopImg } from './shop-image';

/** Category with its picture and the name over a soft light veil. */
export function CategoryTile({
  category,
  eager = false,
}: {
  category: CategoryTileData;
  eager?: boolean;
}) {
  return (
    <Link
      href={category.url}
      className="group relative block aspect-[16/11] overflow-hidden rounded-card bg-lavender-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-vivid lg:aspect-[5/4] lg:rounded-[1.75rem]"
    >
      <ShopImg
        image={category.image}
        alt=""
        eager={eager}
        sizes="(min-width: 1024px) 600px, 50vw"
        className="transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-white/90 via-white/40 to-transparent lg:bg-gradient-to-t lg:from-night/85 lg:via-night/25 lg:to-transparent"
      />
      <span className="absolute top-3 right-3 left-3 text-base leading-tight font-extrabold text-ink sm:top-4 sm:left-4 sm:text-xl lg:top-auto lg:right-8 lg:bottom-7 lg:left-8 lg:text-[2rem] lg:tracking-[-0.02em] lg:text-white">
        {category.name}
      </span>
    </Link>
  );
}
