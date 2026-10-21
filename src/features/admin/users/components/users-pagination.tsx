import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { pagerItemClass } from '../../components/pager';
import type { AdminUser, Pagination } from '../types';

type PaginationItem = number | 'ellipsis-left' | 'ellipsis-right';

function buildPaginationItems(
  currentPage: number,
  lastPage: number,
): PaginationItem[] {
  if (lastPage <= 1) {
    return [];
  }

  if (lastPage <= 7) {
    return Array.from({ length: lastPage }, (_, index) => index + 1);
  }

  const pages = Array.from(
    new Set([1, lastPage, currentPage - 1, currentPage, currentPage + 1]),
  )
    .filter((page) => page >= 1 && page <= lastPage)
    .sort((a, b) => a - b);

  const result: PaginationItem[] = [];

  pages.forEach((page, index) => {
    const previous = pages[index - 1];

    if (previous !== undefined && page - previous > 1) {
      result.push(previous === 1 ? 'ellipsis-left' : 'ellipsis-right');
    }

    result.push(page);
  });

  return result;
}

const disabledClass =
  'inline-flex size-11 items-center justify-center rounded-control border border-line bg-white text-muted opacity-50';

export function UsersPagination({
  users,
  onPage,
}: {
  users: Pagination<AdminUser>;
  onPage: (page: number) => void;
}) {
  const { t } = useTranslation();
  const items = buildPaginationItems(users.current_page, users.last_page);

  if (users.total === 0) {
    return null;
  }

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
      <p className="text-[15px] text-muted tabular-nums">
        {t('admin.users.shown', {
          from: users.from ?? 0,
          to: users.to ?? 0,
          total: users.total,
        })}
      </p>

      {items.length > 0 && (
        <nav
          aria-label={t('admin.common.pagination')}
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            disabled={users.current_page <= 1}
            onClick={() => onPage(users.current_page - 1)}
            className={
              users.current_page <= 1 ? disabledClass : pagerItemClass()
            }
          >
            <ChevronLeft aria-hidden="true" size={20} strokeWidth={1.75} />
            <span className="sr-only">{t('admin.common.previous')}</span>
          </button>

          {items.map((item) =>
            typeof item === 'number' ? (
              <button
                key={item}
                type="button"
                aria-current={users.current_page === item ? 'page' : undefined}
                aria-label={t('admin.common.page', { page: item })}
                onClick={() => onPage(item)}
                className={pagerItemClass(users.current_page === item)}
              >
                {item}
              </button>
            ) : (
              <span
                key={item}
                aria-hidden="true"
                className="inline-flex size-11 items-center justify-center text-muted"
              >
                …
              </span>
            ),
          )}

          <button
            type="button"
            disabled={users.current_page >= users.last_page}
            onClick={() => onPage(users.current_page + 1)}
            className={
              users.current_page >= users.last_page
                ? disabledClass
                : pagerItemClass()
            }
          >
            <ChevronRight aria-hidden="true" size={20} strokeWidth={1.75} />
            <span className="sr-only">{t('admin.common.next')}</span>
          </button>
        </nav>
      )}
    </div>
  );
}
