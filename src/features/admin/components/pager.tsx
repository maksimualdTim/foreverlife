import Link from '@/components/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

export type PaginatorLink = {
  url: string | null;
  label: string;
  active: boolean;
};

export function pagerItemClass(active = false): string {
  return cn(
    'inline-flex size-11 items-center justify-center rounded-control text-[15px] font-bold tabular-nums transition-colors',
    active
      ? 'bg-primary text-white'
      : 'border border-line bg-white text-ink hover:border-line-strong hover:text-primary',
  );
}

const disabledClass =
  'inline-flex size-11 items-center justify-center rounded-control border border-line bg-white text-muted opacity-50';

/** Page links of a Laravel paginator («‹ 1 2 … 9 ›»). */
export function Pager({
  links,
  className,
}: {
  links: PaginatorLink[];
  className?: string;
}) {
  const { t } = useTranslation();

  if (links.length <= 3) {
    return null;
  }

  const previous = links[0];
  const next = links[links.length - 1];
  const pages = links.slice(1, -1);

  return (
    <nav
      aria-label={t('admin.common.pagination')}
      className={cn('mt-5 flex flex-wrap items-center gap-1.5', className)}
    >
      {previous.url ? (
        <Link
          href={previous.url}
          scroll={false}
          className={pagerItemClass()}
          aria-label={t('admin.common.previous')}
        >
          <ChevronLeft aria-hidden="true" size={20} strokeWidth={1.75} />
        </Link>
      ) : (
        <span aria-hidden="true" className={disabledClass}>
          <ChevronLeft size={20} strokeWidth={1.75} />
        </span>
      )}

      {pages.map((link, index) =>
        link.url === null ? (
          <span
            key={`gap-${index}`}
            aria-hidden="true"
            className="inline-flex size-11 items-center justify-center text-muted"
          >
            …
          </span>
        ) : (
          <Link
            key={link.url}
            href={link.url}
            scroll={false}
            aria-current={link.active ? 'page' : undefined}
            aria-label={t('admin.common.page', { page: link.label })}
            className={pagerItemClass(link.active)}
          >
            {link.label}
          </Link>
        ),
      )}

      {next.url ? (
        <Link
          href={next.url}
          scroll={false}
          className={pagerItemClass()}
          aria-label={t('admin.common.next')}
        >
          <ChevronRight aria-hidden="true" size={20} strokeWidth={1.75} />
        </Link>
      ) : (
        <span aria-hidden="true" className={disabledClass}>
          <ChevronRight size={20} strokeWidth={1.75} />
        </span>
      )}
    </nav>
  );
}

/** Shows server validation errors that have no field of their own. */
export function ErrorList({ errors }: { errors: Record<string, string> }) {
  const { t } = useTranslation();
  const messages = Object.values(errors).filter(Boolean);

  if (messages.length === 0) {
    return null;
  }

  return (
    <div
      role="alert"
      className="rounded-control bg-red-50 px-4 py-3.5 text-[15px] leading-6 text-red-800"
    >
      <p className="font-bold">{t('admin.common.errorTitle')}</p>
      <ul className="mt-1 list-disc pl-5">
        {messages.map((message, index) => (
          <li key={index}>{message}</li>
        ))}
      </ul>
    </div>
  );
}
