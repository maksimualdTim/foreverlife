import type { ReactNode } from 'react';

import { FileText, type LucideIcon } from 'lucide-react';

import { cn } from './cn';

export function EmptyState({
  title,
  description,
  icon: Icon = FileText,
  action,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 px-4 py-10 text-center',
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        size={56}
        strokeWidth={1.5}
        className="text-line-strong"
      />
      <p className="text-lg font-medium text-muted">{title}</p>
      {description && (
        <p className="max-w-sm text-[15px] text-muted">{description}</p>
      )}
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'block animate-pulse rounded-xl bg-lavender-soft',
        className,
      )}
    />
  );
}
