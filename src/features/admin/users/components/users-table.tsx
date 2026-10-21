'use client';

import { useState, useTransition } from 'react';

import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, RotateCcw, SlidersHorizontal, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { EmptyState } from '@/components/ui/empty-state';
import { SelectField } from '@/features/auth/components/form-field';

import { Panel } from '../../components/panel';

import { RANK_CODES, RANK_VALUES, SORT_KEYS } from '../labels';
import type {
  AdminUser,
  AdminUserSort,
  BanFilter,
  Market,
  Pagination,
  SortDirection,
  UserRankValue,
  UsersFilters,
} from '../types';

import BanUserModal from './ban-user-modal';
import EditUserModal from './edit-user-modal';
import { UserCard } from './user-card';
import { UsersDataTable } from './users-data-table';
import { UsersPagination } from './users-pagination';
import UsersSearch from './users-search';

type Props = {
  users: Pagination<AdminUser>;
  filters: UsersFilters;
};

type NavigateParams = {
  search?: string | null;
  rank?: UserRankValue | null;
  ban?: Exclude<BanFilter, 'all'> | null;
  market?: Market | null;
  sort?: AdminUserSort | null;
  direction?: SortDirection;
  page?: number;
};

/** Users list: filters, desktop table / mobile cards, pages and modals. */
export default function UsersTable({ users, filters }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const [loading, startTransition] = useTransition();
  const visit = (params: Record<string, string | number>) => {
    const query = new URLSearchParams(
      Object.entries(params).map(([key, value]) => [key, String(value)]),
    ).toString();

    startTransition(() =>
      router.replace(query === '' ? pathname : `${pathname}?${query}`, {
        scroll: false,
      }),
    );
  };
  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [banUser, setBanUser] = useState<AdminUser | null>(null);
  const [banOpen, setBanOpen] = useState(false);
  const [searchKey, setSearchKey] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const navigate = (changes: NavigateParams) => {
    const next = {
      search: changes.search !== undefined ? changes.search : filters.search,
      rank: changes.rank !== undefined ? changes.rank : filters.rank,
      ban: changes.ban !== undefined ? changes.ban : filters.ban,
      market: changes.market !== undefined ? changes.market : filters.market,
      sort: changes.sort !== undefined ? changes.sort : filters.sort,
      direction: changes.direction ?? filters.direction,
      page: changes.page ?? 1,
    };

    const params: Record<string, string | number> = {};

    if (next.search) {
      params.search = next.search;
    }

    if (next.rank !== null) {
      params.rank = next.rank;
    }

    if (next.ban) {
      params.ban = next.ban;
    }

    if (next.market) {
      params.market = next.market;
    }

    if (next.sort) {
      params.sort = next.sort;
      params.direction = next.direction;
    }

    if (next.page > 1) {
      params.page = next.page;
    }

    visit(params);
  };

  const handleSort = (sort: AdminUserSort) => {
    navigate({
      sort,
      direction:
        filters.sort === sort && filters.direction === 'desc' ? 'asc' : 'desc',
    });
  };

  const openEdit = (user: AdminUser) => {
    setEditUser(user);
    setEditOpen(true);
  };

  const openBan = (user: AdminUser) => {
    setBanUser(user);
    setBanOpen(true);
  };

  const activeSelects = [
    filters.rank,
    filters.ban,
    filters.market,
    filters.sort,
  ].filter((value) => value !== null).length;
  const hasFilters = Boolean(filters.search) || activeSelects > 0;

  const resetFilters = () => {
    setSearchKey((key) => key + 1);
    visit({});
  };

  const sortValue = filters.sort ? `${filters.sort}:${filters.direction}` : '';

  return (
    <>
      <Panel as="section" padding="md" aria-label={t('admin.users.filters')}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))_minmax(0,1.4fr)]">
          <UsersSearch
            key={searchKey}
            className="sm:col-span-2 xl:col-span-1"
            initialValue={filters.search ?? ''}
            onSearch={(search) => navigate({ search, page: 1 })}
          />

          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="users-filter-fields"
            onClick={() => setFiltersOpen((open) => !open)}
            className="flex min-h-12 items-center justify-between gap-3 rounded-control bg-lavender-soft px-4 text-[15px] font-bold text-primary sm:hidden"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal
                aria-hidden="true"
                size={18}
                strokeWidth={1.75}
              />
              {t('admin.users.filters')}
              {activeSelects > 0 && (
                <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-primary px-1.5 text-xs leading-6 text-white">
                  <span className="sr-only">
                    {t('admin.users.activeFilters', { count: activeSelects })}
                  </span>
                  <span aria-hidden="true">{activeSelects}</span>
                </span>
              )}
            </span>
            <ChevronDown
              aria-hidden="true"
              size={20}
              strokeWidth={1.75}
              className={cn(
                'transition-transform',
                filtersOpen && 'rotate-180',
              )}
            />
          </button>

          <div
            id="users-filter-fields"
            className={cn(filtersOpen ? 'grid' : 'hidden', 'gap-4 sm:contents')}
          >
            <SelectField
              label={t('admin.users.rank')}
              value={filters.rank === null ? '' : String(filters.rank)}
              onChange={(event) =>
                navigate({
                  rank:
                    event.target.value === ''
                      ? null
                      : (Number(event.target.value) as UserRankValue),
                })
              }
            >
              <option value="">{t('admin.users.allRanks')}</option>
              {RANK_VALUES.map((value) => (
                <option key={value} value={value}>
                  {t(`admin.ranks.${RANK_CODES[value]}`)}
                </option>
              ))}
            </SelectField>

            <SelectField
              label={t('admin.users.market')}
              value={filters.market ?? ''}
              onChange={(event) =>
                navigate({
                  market:
                    event.target.value === ''
                      ? null
                      : (event.target.value as Market),
                })
              }
            >
              <option value="">{t('admin.users.allMarkets')}</option>
              <option value="uz">{t('admin.markets.UZ')}</option>
              <option value="kz">{t('admin.markets.KZ')}</option>
            </SelectField>

            <SelectField
              label={t('admin.users.banFilter')}
              value={filters.ban ?? ''}
              onChange={(event) =>
                navigate({
                  ban:
                    event.target.value === ''
                      ? null
                      : (event.target.value as Exclude<BanFilter, 'all'>),
                })
              }
            >
              <option value="">{t('admin.users.banAll')}</option>
              <option value="not_banned">{t('admin.users.notBanned')}</option>
              <option value="banned">{t('admin.users.banned')}</option>
            </SelectField>

            <SelectField
              label={t('admin.users.sort')}
              value={sortValue}
              onChange={(event) => {
                if (event.target.value === '') {
                  navigate({ sort: null, direction: 'desc' });

                  return;
                }

                const [sort, direction] = event.target.value.split(':');

                navigate({
                  sort: sort as AdminUserSort,
                  direction: direction as SortDirection,
                });
              }}
            >
              <option value="">{t('admin.users.sortDefault')}</option>
              {SORT_KEYS.flatMap((key) =>
                (['desc', 'asc'] as const).map((direction) => (
                  <option
                    key={`${key}:${direction}`}
                    value={`${key}:${direction}`}
                  >
                    {t(`admin.users.sortBy.${key}`)} —{' '}
                    {t(`admin.users.${direction}`)}
                  </option>
                )),
              )}
            </SelectField>
          </div>
        </div>

        {hasFilters && (
          <div className="mt-4 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              icon={
                <RotateCcw aria-hidden="true" size={17} strokeWidth={1.75} />
              }
            >
              {t('admin.users.resetFilters')}
            </Button>
          </div>
        )}
      </Panel>

      <section
        aria-label={t('admin.users.list')}
        aria-busy={loading || undefined}
        className={cn(
          'mt-5 transition-opacity',
          loading && 'pointer-events-none opacity-60',
        )}
      >
        {users.data.length === 0 ? (
          <Panel>
            <EmptyState
              icon={Users}
              title={t('admin.users.empty')}
              description={t('admin.users.emptyHint')}
              action={
                hasFilters ? (
                  <Button variant="secondary" onClick={resetFilters}>
                    {t('admin.users.resetFilters')}
                  </Button>
                ) : undefined
              }
            />
          </Panel>
        ) : (
          <>
            <UsersDataTable
              users={users.data}
              filters={filters}
              onSort={handleSort}
              onEdit={openEdit}
              onBan={openBan}
            />

            <ul className="grid gap-3 md:grid-cols-2 xl:hidden">
              {users.data.map((user) => (
                <li key={user.id}>
                  <UserCard user={user} onEdit={openEdit} onBan={openBan} />
                </li>
              ))}
            </ul>
          </>
        )}

        <UsersPagination users={users} onPage={(page) => navigate({ page })} />
      </section>

      <EditUserModal
        user={editUser}
        isOpen={editOpen}
        onOpenChange={setEditOpen}
      />

      <BanUserModal user={banUser} isOpen={banOpen} onOpenChange={setBanOpen} />
    </>
  );
}
