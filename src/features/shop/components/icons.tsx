import { Plus, ShoppingBag } from 'lucide-react';

import { cn } from '@/components/ui/cn';

/** Shopping bag with a plus («В корзину»). */
export function BagPlusIcon({
  size = 20,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn('relative inline-flex shrink-0', className)}
    >
      <ShoppingBag size={size} strokeWidth={1.75} />
      <Plus
        size={Math.round(size * 0.55)}
        strokeWidth={2.5}
        className="absolute -right-1.5 -bottom-1"
      />
    </span>
  );
}

/** Small country badge for the region pill (decorative). */
export function RegionFlag({ code }: { code: 'UZ' | 'KZ' }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-block size-6 shrink-0 rounded-full ring-1 ring-black/10',
        code === 'UZ'
          ? 'bg-[linear-gradient(to_bottom,#0099b5_0_33%,#ce1126_33%_36%,#fff_36%_64%,#ce1126_64%_67%,#1eb53a_67%)]'
          : 'bg-[radial-gradient(circle_at_50%_46%,#fec50c_0_24%,#00afca_25%)]',
      )}
    />
  );
}
