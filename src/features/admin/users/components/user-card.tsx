import type { ReactNode } from 'react';

import { useTranslation } from 'react-i18next';

import { useFormatters } from '@/lib/format';

import { Panel } from '../../components/panel';
import { formatAdminDate } from '../../format';
import type { AdminUser } from '../types';

import UserActions from './user-actions';
import {
  BalanceValue,
  BlockedBadge,
  MarketLabel,
  ProgramValue,
  RankBadge,
  VolumeValue,
} from './user-cells';

function Figure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

/** One user on screens below 1280px. */
export function UserCard({
  user,
  onEdit,
  onBan,
}: {
  user: AdminUser;
  onEdit: (user: AdminUser) => void;
  onBan: (user: AdminUser) => void;
}) {
  const { t } = useTranslation();
  const { units } = useFormatters();

  return (
    <Panel as="article" padding="md" className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold text-ink">
            {user.firstName} {user.lastName}
          </h2>
          <p className="text-[15px] text-muted tabular-nums">{user.phone}</p>
          <p className="text-sm text-muted">
            ID {user.id} · <MarketLabel user={user} />
          </p>
        </div>
        {user.isBanned && <BlockedBadge />}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <RankBadge user={user} />
        <span className="text-sm text-muted">
          {t(`admin.roles.${user.role}`)}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-[15px]">
        <div className="col-span-2">
          <Figure label={t('admin.users.columns.program')}>
            <ProgramValue user={user} />
          </Figure>
        </div>
        <Figure label={t('admin.users.columns.balance')}>
          <BalanceValue user={user} />
        </Figure>
        <Figure label={t('admin.users.columns.expectedIncome')}>
          <span className="font-bold text-ink tabular-nums">
            {units(user.expectedIncome)}
          </span>
        </Figure>
        <Figure label={t('admin.users.columns.left')}>
          <VolumeValue
            withUpgrade={user.leftVolume}
            withoutUpgrade={user.leftVolumeWithoutUpgrade}
          />
        </Figure>
        <Figure label={t('admin.users.columns.right')}>
          <VolumeValue
            withUpgrade={user.rightVolume}
            withoutUpgrade={user.rightVolumeWithoutUpgrade}
          />
        </Figure>
      </dl>

      <p className="mt-4 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-3 text-sm text-muted">
        <span>
          {user.sponsorId
            ? t('admin.users.sponsorId', { id: user.sponsorId })
            : t('admin.users.noSponsor')}
        </span>
        <span>
          {t('admin.users.registeredAt', {
            date: formatAdminDate(user.registeredAt),
          })}
        </span>
      </p>

      <div className="mt-auto pt-4">
        <UserActions user={user} onEdit={onEdit} onBan={onBan} layout="card" />
      </div>
    </Panel>
  );
}
