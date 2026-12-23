import type { ReactNode } from 'react';

import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';
import { useFormatters } from '@/lib/format';

import { formatAdminDate } from '../../format';
import type { AdminUser, AdminUserSort, UsersFilters } from '../types';

import UserActions from './user-actions';
import {
  BalanceValue,
  BlockedBadge,
  MarketLabel,
  ProgramValue,
  RankBadge,
  VolumeValue,
} from './user-cells';

function SortHeader({
  label,
  sort,
  filters,
  onSort,
  className,
}: {
  label: string;
  sort: AdminUserSort;
  filters: UsersFilters;
  onSort: (sort: AdminUserSort) => void;
  className?: string;
}) {
  const { t } = useTranslation();
  const active = filters.sort === sort;
  const Icon = !active
    ? ArrowUpDown
    : filters.direction === 'asc'
      ? ArrowUp
      : ArrowDown;

  return (
    <th
      scope="col"
      aria-sort={
        active
          ? filters.direction === 'asc'
            ? 'ascending'
            : 'descending'
          : undefined
      }
      className={cn('px-3 py-2 text-left', className)}
    >
      <button
        type="button"
        onClick={() => onSort(sort)}
        title={t('admin.users.sortColumn', { column: label })}
        className={cn(
          '-mx-2 inline-flex min-h-9 items-center gap-1.5 rounded-[0.625rem] px-2 text-left leading-tight font-bold transition-colors hover:bg-lavender-soft hover:text-primary',
          active ? 'text-primary' : 'text-muted',
        )}
      >
        {label}
        <Icon
          aria-hidden="true"
          size={15}
          strokeWidth={2}
          className="shrink-0"
        />
      </button>
    </th>
  );
}

function Header({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <th
      scope="col"
      className={cn(
        'px-3 py-2 text-left leading-tight font-bold text-muted',
        className,
      )}
    >
      {children}
    </th>
  );
}

/** Desktop table (≥1280px); smaller screens get cards. */
export function UsersDataTable({
  users,
  filters,
  onSort,
  onEdit,
  onBan,
}: {
  users: AdminUser[];
  filters: UsersFilters;
  onSort: (sort: AdminUserSort) => void;
  onEdit: (user: AdminUser) => void;
  onBan: (user: AdminUser) => void;
}) {
  const { t } = useTranslation();
  const { units } = useFormatters();

  return (
    <div className="hidden overflow-hidden rounded-card border border-line bg-white xl:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] border-collapse text-sm">
          <caption className="sr-only">{t('admin.users.list')}</caption>
          <thead className="border-b border-line bg-canvas text-[13px]">
            <tr>
              <Header className="pl-5">{t('admin.users.columns.user')}</Header>
              <Header>{t('admin.users.columns.status')}</Header>
              <SortHeader
                label={t('admin.users.columns.program')}
                sort="program_expires_at"
                filters={filters}
                onSort={onSort}
              />
              <SortHeader
                label={t('admin.users.columns.balance')}
                sort="balance"
                filters={filters}
                onSort={onSort}
              />
              <SortHeader
                label={t('admin.users.columns.expectedIncome')}
                sort="expected_income"
                filters={filters}
                onSort={onSort}
              />
              <SortHeader
                label={t('admin.users.columns.left')}
                sort="left_volume"
                filters={filters}
                onSort={onSort}
              />
              <SortHeader
                label={t('admin.users.columns.right')}
                sort="right_volume"
                filters={filters}
                onSort={onSort}
              />
              <Header className="pr-5">
                <span className="sr-only">
                  {t('admin.users.columns.actions')}
                </span>
              </Header>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((user) => (
              <tr
                key={user.id}
                className="align-top transition-colors hover:bg-canvas"
              >
                <th
                  scope="row"
                  className="py-3 pr-3 pl-5 text-left font-normal"
                >
                  <span className="block max-w-56 truncate font-bold text-ink">
                    {user.firstName} {user.lastName}
                  </span>
                  <span className="block text-[13px] whitespace-nowrap text-muted tabular-nums">
                    {user.phone}
                  </span>
                  <span className="block text-[13px] text-muted">
                    ID {user.id} · <MarketLabel user={user} />
                    {' · '}
                    {user.sponsorId
                      ? t('admin.users.sponsorId', { id: user.sponsorId })
                      : t('admin.users.noSponsor')}
                  </span>
                </th>
                <td className="px-3 py-3">
                  <span className="flex flex-wrap gap-1">
                    <RankBadge user={user} />
                    {user.isBanned && <BlockedBadge />}
                  </span>
                  <span className="mt-0.5 block text-[13px] whitespace-nowrap text-muted">
                    {t(`admin.roles.${user.role}`)}
                  </span>
                  <span className="block text-[13px] whitespace-nowrap text-muted tabular-nums">
                    {formatAdminDate(user.registeredAt)}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <ProgramValue user={user} />
                </td>
                <td className="px-3 py-3">
                  <BalanceValue user={user} />
                </td>
                <td className="px-3 py-3 font-bold whitespace-nowrap text-ink tabular-nums">
                  {units(user.expectedIncome)}
                </td>
                <td className="px-3 py-3">
                  <VolumeValue
                    withUpgrade={user.leftVolume}
                    withoutUpgrade={user.leftVolumeWithoutUpgrade}
                  />
                </td>
                <td className="px-3 py-3">
                  <VolumeValue
                    withUpgrade={user.rightVolume}
                    withoutUpgrade={user.rightVolumeWithoutUpgrade}
                  />
                </td>
                <td className="py-2.5 pr-5 pl-3">
                  <UserActions
                    user={user}
                    onEdit={onEdit}
                    onBan={onBan}
                    size="sm"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
