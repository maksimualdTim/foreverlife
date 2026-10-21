import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { useFormatters } from '@/lib/format';

import { marketCode, rankCode } from '../labels';
import type { AdminUser } from '../types';

export function AccessBadge({ user }: { user: AdminUser }) {
  const { t } = useTranslation();

  return user.isBanned ? (
    <Badge tone="danger" size="sm">
      {t('admin.users.blocked')}
    </Badge>
  ) : (
    <Badge tone="success" size="sm">
      {t('admin.users.active')}
    </Badge>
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
