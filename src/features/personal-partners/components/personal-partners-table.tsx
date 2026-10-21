import type { ReactNode } from 'react';

import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Search,
  UsersRound,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';

import { cn } from '@/components/ui/cn';
import { EmptyState, Skeleton } from '@/components/ui/empty-state';
import { Panel } from '@/features/office/components/panel';
import { formatOfficeDateTime } from '@/features/office/lib/period';

import { usePersonalPartners } from '../hooks/use-personal-partners';

const PER_PAGE = 10;

export function PersonalPartnersTable() {
  const { t } = useTranslation('translation', {
    keyPrefix: 'office.partners',
  });

  const {
    partners,

    total,
    totalPages,

    page,
    setPage,

    query,
    setQuery,

    debouncedQuery,

    clearSearch,

    isLoading,
    isValidating,

    error,

    mutate,
  } = usePersonalPartners(PER_PAGE);

  return (
    <Panel padding="none" className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="relative w-full sm:max-w-md">
          <label htmlFor="partners-search" className="sr-only">
            {t('searchPlaceholder')}
          </label>
          <Search
            aria-hidden="true"
            size={20}
            strokeWidth={1.75}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
          />

          <input
            id="partners-search"
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            placeholder={t('searchPlaceholder')}
            className="h-12 w-full rounded-full border border-line bg-canvas pr-20 pl-12 text-base text-ink transition-colors outline-none placeholder:text-subtle hover:border-line-strong focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/15"
          />

          <div className="absolute top-1/2 right-1.5 flex -translate-y-1/2 items-center gap-1">
            {isValidating && (
              <LoaderCircle
                aria-hidden="true"
                className="size-5 animate-spin text-primary"
              />
            )}

            {query && (
              <button
                type="button"
                onClick={clearSearch}
                className="inline-flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-lavender-soft hover:text-primary"
              >
                <X aria-hidden="true" size={17} strokeWidth={1.75} />
                <span className="sr-only">{t('clearSearch')}</span>
              </button>
            )}
          </div>
        </div>

        {!isLoading && (
          <p
            aria-live="polite"
            className="shrink-0 text-[15px] text-muted sm:text-right"
          >
            {debouncedQuery
              ? t('searchResult', {
                  query: debouncedQuery,
                  count: total,
                })
              : t('total', {
                  count: total,
                })}
          </p>
        )}
      </div>

      {isLoading ? (
        <PartnersLoading />
      ) : error ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-6 text-center">
          <p role="alert" className="text-[15px] text-red-700">
            {t('loadError')}
          </p>

          <Button variant="secondary" size="sm" onClick={() => void mutate()}>
            {t('retry')}
          </Button>
        </div>
      ) : partners.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title={debouncedQuery ? t('searchEmptyTitle') : t('emptyTitle')}
          description={
            debouncedQuery ? t('searchEmptyDescription') : t('emptyDescription')
          }
        />
      ) : (
        <>
          <ul className="divide-y divide-line sm:hidden">
            {partners.map((partner) => (
              <li key={partner.publicId} className="flex gap-3 px-4 py-4">
                <PartnerAvatar />
                <div className="min-w-0">
                  <p className="text-[15px] font-bold break-words text-ink">
                    {partner.firstName} {partner.lastName}
                  </p>
                  <p className="mt-0.5 text-sm text-muted">
                    ID {partner.publicId}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {t('columns.registeredAt')}:{' '}
                    <span className="text-ink tabular-nums">
                      {formatOfficeDateTime(partner.registeredAt)}
                    </span>
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden w-full overflow-x-auto sm:block">
            <table className="w-full min-w-[640px] border-collapse">
              <thead>
                <tr className="border-b border-line bg-canvas">
                  <TableHeading>{t('columns.id')}</TableHeading>
                  <TableHeading>{t('columns.partner')}</TableHeading>
                  <TableHeading>{t('columns.registeredAt')}</TableHeading>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {partners.map((partner) => (
                  <tr
                    key={partner.publicId}
                    className="transition-colors hover:bg-lavender-soft/50"
                  >
                    <td className="px-5 py-4 text-[15px] font-medium whitespace-nowrap text-muted tabular-nums">
                      {partner.publicId}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <PartnerAvatar />
                        <span className="min-w-0 truncate text-[15px] font-bold text-ink">
                          {partner.firstName} {partner.lastName}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-[15px] whitespace-nowrap text-muted tabular-nums">
                      {formatOfficeDateTime(partner.registeredAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <PageNavigation
              page={page}
              totalPages={totalPages}
              onChange={setPage}
            />
          )}
        </>
      )}
    </Panel>
  );
}

function TableHeading({ children }: { children: ReactNode }) {
  return (
    <th
      scope="col"
      className="px-5 py-3 text-left text-sm font-medium text-muted"
    >
      {children}
    </th>
  );
}

function PartnerAvatar() {
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-lavender text-primary"
    >
      <UsersRound size={18} strokeWidth={1.75} />
    </span>
  );
}

function PartnersLoading() {
  return (
    <div aria-hidden="true" className="divide-y divide-line">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-4">
          <Skeleton className="size-10 shrink-0" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="ml-auto hidden h-4 w-32 sm:block" />
        </div>
      ))}
    </div>
  );
}

/** «‹ 1 … 4 5 6 … 12 ›» */
function PageNavigation({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  const { t } = useTranslation();
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)
    .filter(
      (number) =>
        number === 1 || number === totalPages || Math.abs(number - page) <= 1,
    )
    .flatMap((number, index, list) =>
      index > 0 && number - list[index - 1] > 1 ? [0, number] : [number],
    );
  const arrowClass =
    'inline-flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-lavender-soft hover:text-primary disabled:pointer-events-none disabled:opacity-40';

  return (
    <nav
      aria-label={t('office.partners.title')}
      className="flex items-center justify-center gap-1 border-t border-line px-4 py-3"
    >
      <button
        type="button"
        disabled={page === 1}
        onClick={() => onChange(Math.max(1, page - 1))}
        className={arrowClass}
      >
        <ChevronLeft aria-hidden="true" size={20} />
        <span className="sr-only">{t('shop.previous')}</span>
      </button>

      {pages.map((number, index) =>
        number === 0 ? (
          <span
            key={`gap-${index}`}
            aria-hidden="true"
            className="px-1 text-muted"
          >
            …
          </span>
        ) : (
          <button
            key={number}
            type="button"
            aria-current={number === page ? 'page' : undefined}
            onClick={() => onChange(number)}
            className={cn(
              'inline-flex size-11 items-center justify-center rounded-full text-[15px] font-bold tabular-nums transition-colors',
              number === page
                ? 'bg-primary text-white'
                : 'text-ink hover:bg-lavender-soft hover:text-primary',
            )}
          >
            {number}
          </button>
        ),
      )}

      <button
        type="button"
        disabled={page === totalPages}
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        className={arrowClass}
      >
        <ChevronRight aria-hidden="true" size={20} />
        <span className="sr-only">{t('shop.next')}</span>
      </button>
    </nav>
  );
}
