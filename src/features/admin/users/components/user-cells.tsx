import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { useFormatters } from '@/lib/format';
import { programName } from '@/lib/program-name';

import { formatAdminDate } from '../../format';
import { marketCode, rankCode } from '../labels';
import type { AdminUser } from '../types';

export function BlockedBadge() {
  const { t } = useTranslation();

  return (
    <Badge tone="danger" size="sm">
      {t('admin.users.blocked')}
    </Badge>
  );
}

/** Whether the partner is active, with the package in effect and its last day below. */
export function ProgramValue({ user }: { user: AdminUser }) {
  const { t } = useTranslation();

  return (
    <>
      <Badge tone={user.isActive ? 'success' : 'muted'} size="sm">
        {t(user.isActive ? 'admin.users.active' : 'admin.users.inactive')}
      </Badge>
      {user.program && (
        <span className="mt-0.5 block text-[13px] leading-5 whitespace-nowrap text-muted tabular-nums">
          <span className="font-bold text-ink">
            {programName(user.program)}
          </span>{' '}
          {t('admin.users.programUntil', {
            date: formatAdminDate(user.programExpiresAt),
          })}
        </span>
      )}
    </>
  );
}

export function RankBadge({ user }: { user: AdminUser }) {
  const { t } = useTranslation();

  return (
    <Badge
      tone={user.rank && user.rank.value > 0 ? 'lavender' : 'muted'}
      size="sm"
    >
      {t(`admin.ranks.${rankCode(user.rank?.value)}`)}
    </Badge>
  );
}

export function MarketLabel({ user }: { user: AdminUser }) {
  const { t } = useTranslation();
  const code = marketCode(user.market);

  return code ? (
    <abbr title={t(`admin.markets.${code}`)} className="no-underline">
      {code}
    </abbr>
  ) : (
    <>{user.market}</>
  );
}

/** Main balance with the gift balance and the review flag below. */
export function BalanceValue({ user }: { user: AdminUser }) {
  const { t } = useTranslation();
  const { units } = useFormatters();

  return (
    <>
      <span className="block font-bold whitespace-nowrap text-ink tabular-nums">
        {units(user.balance)}
      </span>
      <span className="block text-[13px] leading-5 text-muted">
        {t('admin.users.gift', { amount: units(user.giftBalance) })}
      </span>
      {user.balanceReviewRequired && (
        <Badge tone="gold" size="sm" className="mt-1">
          {t('admin.users.reviewBalance')}
        </Badge>
      )}
    </>
  );
}

/** Branch volume in points with the value without upgrades below. */
export function VolumeValue({
  withUpgrade,
  withoutUpgrade,
}: {
  withUpgrade: string;
  withoutUpgrade: string;
}) {
  const { t } = useTranslation();
  const { points } = useFormatters();

  return (
    <>
      <span className="block font-bold whitespace-nowrap text-ink tabular-nums">
        {points(withUpgrade)}
      </span>
      <span className="block text-[13px] leading-5 text-muted">
        {t('admin.users.withoutUpgrade', { value: points(withoutUpgrade) })}
      </span>
    </>
  );
}
