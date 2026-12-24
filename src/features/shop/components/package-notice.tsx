import { TriangleAlert } from 'lucide-react';

import { cn } from '@/components/ui/cn';
import type { PackageNotice as Notice } from '@/features/shop/types';

/** Warns that the package being bought extends or lowers the running one. */
export function PackageNotice({
  notice,
  className,
}: {
  notice: Notice | null;
  className?: string;
}) {
  if (notice === null) {
    return null;
  }

  return (
    <p
      role="status"
      className={cn(
        'flex items-start gap-2 rounded-control px-4 py-3 text-[15px]',
        notice.type === 'downgrade'
          ? 'bg-red-50 text-red-800'
          : 'bg-amber-50 text-amber-900',
        className,
      )}
    >
      <TriangleAlert
        aria-hidden="true"
        size={20}
        strokeWidth={1.75}
        className="mt-0.5 shrink-0"
      />
      {notice.message}
    </p>
  );
}
