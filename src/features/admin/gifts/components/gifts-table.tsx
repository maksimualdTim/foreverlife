'use client';

import { useState, useTransition } from 'react';

import { toast } from '@heroui/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Gift, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { EmptyState } from '@/components/ui/empty-state';
import { SelectField, TextField } from '@/features/auth/components/form-field';

import { Panel } from '../../components/panel';
import { formatAdminDateTime } from '../../format';
import { RANK_CODES, RANK_VALUES, rankCode } from '../../users/labels';
import type { UserRankValue } from '../../users/types';
import UsersSearch from '../../users/components/users-search';
import { UsersPagination } from '../../users/components/users-pagination';

import type { GiftFilter, GiftsFilters, GiftUser } from '../types';

type Props = {
  items: GiftUser[];
  total: number;
  perPage: number;
};

const FILTER_KEYS = [
  'q',
  'is_gift',
  'status',
  'status_date_from',
  'status_date_to',
] as const;

function readFilters(params: URLSearchParams): GiftsFilters {
  const isGift = params.get('is_gift');
  const status = params.get('status');
  const statusValue = status === null || status === '' ? null : Number(status);

  return {
    q: params.get('q') || null,
    is_gift: isGift === 'yes' || isGift === 'no' ? isGift : null,
    status:
      statusValue !== null && statusValue in RANK_CODES
        ? (statusValue as UserRankValue)
        : null,
    status_date_from: params.get('status_date_from') || null,
    status_date_to: params.get('status_date_to') || null,
    page: Math.max(1, Number(params.get('page')) || 1),
  };
}

function RankBadge({ status }: { status: GiftUser['status'] }) {
  const { t } = useTranslation();

  return (
    <Badge
      tone={status !== null && status >= 0 ? 'lavender' : 'muted'}
      size="sm"
    >
      {t(`admin.ranks.${rankCode(status)}`)}
    </Badge>
  );
}

function GiftCheckbox({
  user,
  busy,
  onToggle,
}: {
  user: GiftUser;
  busy: boolean;
  onToggle: (user: GiftUser, checked: boolean) => void;
}) {
  const { t } = useTranslation();

  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-[15px] font-bold text-ink has-[:disabled]:cursor-wait has-[:disabled]:opacity-60">
      <input
        type="checkbox"
        checked={user.is_gift}
        disabled={busy}
        onChange={(event) => onToggle(user, event.target.checked)}
        className="size-5 shrink-0 cursor-pointer rounded accent-primary"
      />
      {busy ? t('admin.common.saving') : t('admin.gifts.given')}
    </label>
  );
}

/** Gift report: filters, desktop table / mobile cards and the gift checkbox. */
export default function GiftsTable({
  items: initialItems,
  total,
  perPage,
}: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filters = readFilters(searchParams);
  const [loading, startTransition] = useTransition();
  const [items, setItems] = useState(initialItems);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [searchKey, setSearchKey] = useState(0);

  const [loadedItems, setLoadedItems] = useState(initialItems);

  if (loadedItems !== initialItems) {
    setLoadedItems(initialItems);
    setItems(initialItems);
  }

  const navigate = (changes: Partial<GiftsFilters>) => {
    const next = { ...filters, page: 1, ...changes };
    const params = new URLSearchParams();

    for (const key of FILTER_KEYS) {
      const value = next[key];

      if (value !== null && value !== '') {
        params.set(key, String(value));
      }
    }

    if (next.page > 1) {
      params.set('page', String(next.page));
    }

    const query = params.toString();

    startTransition(() =>
      router.replace(query === '' ? pathname : `${pathname}?${query}`, {
        scroll: false,
      }),
    );
  };

  const hasFilters = FILTER_KEYS.some((key) => filters[key] !== null);

  const resetFilters = () => {
    setSearchKey((key) => key + 1);
    startTransition(() => router.replace(pathname, { scroll: false }));
  };

  const setGift = (id: string, checked: boolean, giftAt: string | null) =>
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, is_gift: checked, gift_at: giftAt } : item,
      ),
    );

  const toggleGift = (user: GiftUser, checked: boolean) => {
    setBusyId(user.id);
    setGift(user.id, checked, checked ? new Date().toISOString() : null);

    api
      .post('admin/gift/users', { user_id: user.id, checked })
      .then(() => {
        toast.success(
          checked ? t('admin.gifts.givenToast') : t('admin.gifts.revokedToast'),
        );
        router.refresh();
      })
      .catch(() => {
        setGift(user.id, user.is_gift, user.gift_at);
        toast.danger(t('admin.common.actionFailed'));
      })
      .finally(() => setBusyId(null));
  };

  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const from = total === 0 ? null : (filters.page - 1) * perPage + 1;
  const pagination = {
    data: items,
    current_page: filters.page,
    last_page: lastPage,
    per_page: perPage,
    total,
    from,
    to: from === null ? null : from + items.length - 1,
  };

  return (
    <>
      <Panel as="section" padding="md" aria-label={t('admin.gifts.filters')}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
          <UsersSearch
            key={searchKey}
            className="sm:col-span-2 xl:col-span-1"
            initialValue={filters.q ?? ''}
            onSearch={(q) => navigate({ q })}
          />

          <SelectField
            label={t('admin.gifts.gift')}
            value={filters.is_gift ?? ''}
            onChange={(event) =>
              navigate({
                is_gift:
                  event.target.value === ''
                    ? null
                    : (event.target.value as GiftFilter),
              })
            }
          >
            <option value="">{t('admin.gifts.allUsers')}</option>
            <option value="yes">{t('admin.gifts.withGift')}</option>
            <option value="no">{t('admin.gifts.withoutGift')}</option>
          </SelectField>

          <SelectField
            label={t('admin.gifts.status')}
            value={filters.status === null ? '' : String(filters.status)}
            onChange={(event) =>
              navigate({
                status:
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

          <TextField
            type="date"
            label={t('admin.gifts.statusDateFrom')}
            value={filters.status_date_from ?? ''}
            max={filters.status_date_to ?? undefined}
            onChange={(event) =>
              navigate({ status_date_from: event.target.value || null })
            }
          />

          <TextField
            type="date"
            label={t('admin.gifts.statusDateTo')}
            value={filters.status_date_to ?? ''}
            min={filters.status_date_from ?? undefined}
            onChange={(event) =>
              navigate({ status_date_to: event.target.value || null })
            }
          />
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
        aria-label={t('admin.gifts.list')}
        aria-busy={loading || undefined}
        className={cn(
          'mt-5 transition-opacity',
          loading && 'pointer-events-none opacity-60',
        )}
      >
        {items.length === 0 ? (
          <Panel>
            <EmptyState
              icon={Gift}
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
            <div className="hidden overflow-hidden rounded-card border border-line bg-white md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-sm">
                  <caption className="sr-only">{t('admin.gifts.list')}</caption>
                  <thead className="border-b border-line bg-canvas text-[13px]">
                    <tr>
                      {[
                        t('admin.gifts.columns.user'),
                        t('admin.gifts.columns.status'),
                        t('admin.gifts.columns.statusDate'),
                        t('admin.gifts.columns.gift'),
                        t('admin.gifts.columns.giftDate'),
                      ].map((label, index) => (
                        <th
                          key={label}
                          scope="col"
                          className={cn(
                            'px-3 py-2 text-left leading-tight font-bold text-muted',
                            index === 0 && 'pl-5',
                            index === 4 && 'pr-5',
                          )}
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {items.map((user) => (
                      <tr
                        key={user.id}
                        className="align-middle transition-colors hover:bg-canvas"
                      >
                        <th
                          scope="row"
                          className="py-3 pr-3 pl-5 text-left font-normal"
                        >
                          <span className="block max-w-64 truncate font-bold text-ink">
                            {user.fio || t('admin.gifts.noName')}
                          </span>
                          <span className="block text-[13px] text-muted tabular-nums">
                            ID {user.id} · {user.phone}
                          </span>
                        </th>
                        <td className="px-3 py-3">
                          <RankBadge status={user.status} />
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-muted tabular-nums">
                          {formatAdminDateTime(user.status_awarded_at)}
                        </td>
                        <td className="px-3 py-1.5">
                          <GiftCheckbox
                            user={user}
                            busy={busyId === user.id}
                            onToggle={toggleGift}
                          />
                        </td>
                        <td className="py-3 pr-5 pl-3 whitespace-nowrap text-muted tabular-nums">
                          {formatAdminDateTime(user.gift_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <ul className="grid gap-3 md:hidden">
              {items.map((user) => (
                <li key={user.id}>
                  <Panel padding="md">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-ink">
                          {user.fio || t('admin.gifts.noName')}
                        </p>
                        <p className="text-[13px] text-muted tabular-nums">
                          ID {user.id} · {user.phone}
                        </p>
                      </div>
                      <RankBadge status={user.status} />
                    </div>
                    <p className="mt-2 text-[13px] text-muted">
                      {t('admin.gifts.columns.statusDate')}:{' '}
                      <span className="font-bold text-ink tabular-nums">
                        {formatAdminDateTime(user.status_awarded_at)}
                      </span>
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-2">
                      <GiftCheckbox
                        user={user}
                        busy={busyId === user.id}
                        onToggle={toggleGift}
                      />
                      <span className="text-[13px] text-muted tabular-nums">
                        {formatAdminDateTime(user.gift_at)}
                      </span>
                    </div>
                  </Panel>
                </li>
              ))}
            </ul>
          </>
        )}

        <UsersPagination
          users={pagination}
          onPage={(page) => navigate({ page })}
        />
      </section>
    </>
  );
}
