'use client';

import { useEffect, type ReactNode } from 'react';

import Link from '@/components/link';
import { useRouter } from 'next/navigation';
import {
  ChevronRight,
  FileText,
  Gift,
  Package,
  Settings,
  UserRound,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';

import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { StatColumns, StatList, StatRow } from '@/components/ui/stat-list';
import { PageTitle } from '@/components/ui/typography';
import { Panel } from '@/features/office/components/panel';
import { ActivityVolumes } from '@/features/commerce/components';
import type { Activity } from '@/features/commerce/types';
import {
  PeriodSelect,
  type PayoutPeriod,
} from '@/features/office/components/period-select';
import { useSession } from '@/lib/session/context';
import { useFormatters } from '@/lib/format';

type Bonuses = {
  cashback: string;
  invite: string;
  binary: string;
  /** Actual payouts of a settled period, or the projection. */
  source: 'payouts' | 'projection';
};

type Props = {
  period: PayoutPeriod;
  periods: PayoutPeriod[];
  isCurrent: boolean;
  activity: Activity | null;
  bonuses: Bonuses;
  rankVolumes: Record<string, string> | null;
  wallets: Record<string, string>;
  rank: number;
  total: string;
  remainingPv: string;
  matchedPv: string;
};

const RANK_CODES = [
  'none',
  'partner',
  'leader',
  'bronze',
  'silver',
  'gold',
  'platinum',
  'ruby',
  'emerald',
  'brilliant',
  'prime',
];

export default function OfficePage(props: Props) {
  const { user } = useSession();
  const router = useRouter();
  const isPartner = user?.role === 'partner';
  const shouldPoll = isPartner && props.isCurrent;

  // The current period's projection is recalculated in the background.
  useEffect(() => {
    if (!shouldPoll) {
      return;
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        router.refresh();
      }
    }, 15000);

    return () => window.clearInterval(timer);
  }, [router, shouldPoll]);

  return isPartner ? <PartnerPayouts {...props} /> : <StaffHome />;
}

function PartnerPayouts({
  period,
  periods,
  isCurrent,
  activity,
  bonuses,
  rankVolumes,
  wallets,
  rank,
  total,
  remainingPv,
  matchedPv,
}: Props) {
  const { t } = useTranslation();
  const { units, unitsAsLocal, points } = useFormatters();
  const { user } = useSession();

  const isAccrued = bonuses.source === 'payouts';
  const rankCode = RANK_CODES[rank + 1] ?? 'none';

  const note = isCurrent
    ? t('commerce.expectedRule')
    : t(
        isAccrued || period.status === 'settled'
          ? 'cabinet.payouts.settledNote'
          : 'cabinet.payouts.pendingNote',
      );

  return (
    <>
      <div className="mb-5 flex items-end justify-between gap-3 sm:mb-7">
        <h1 className="min-w-0 text-[2rem] leading-[1.08] font-extrabold tracking-tight text-ink sm:text-[2.5rem] lg:text-5xl">
          {t('cabinet.payouts.title')}
        </h1>
        <PeriodSelect periods={periods} selectedId={period.id} />
      </div>

      <div className="grid gap-4 lg:gap-6">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-6">
          <Card
            tone="lavender"
            as="section"
            aria-labelledby="income-title"
            className="lg:p-8"
          >
            <h2
              id="income-title"
              className="text-xl font-bold text-primary-deep sm:text-2xl"
            >
              {t(
                isAccrued
                  ? 'cabinet.payouts.accruedIncome'
                  : 'cabinet.payouts.expectedIncome',
              )}
            </h2>
            <p className="mt-3 text-[15px] text-ink/70 sm:text-base">
              {t('cabinet.payouts.allBonuses')}
            </p>
            <p className="mt-1 text-[2.75rem] leading-none font-extrabold tracking-tight break-words text-primary-deep tabular-nums sm:text-6xl">
              {units(total)}
            </p>
            <p className="mt-2 text-lg text-ink/70 tabular-nums">
              {t('cabinet.payouts.approximately', {
                amount: unitsAsLocal(total),
              })}
            </p>
            <div
              aria-hidden="true"
              className="my-5 h-2.5 rounded-full bg-line-strong lg:my-7"
            />
            <p className="text-[15px] text-ink/70 sm:text-base">
              {t('cabinet.payouts.giftBonuses')}
            </p>
            <p className="mt-1 text-4xl leading-none font-extrabold tracking-tight break-words text-primary-deep tabular-nums sm:text-5xl">
              {units(bonuses.cashback)}
            </p>
          </Card>

          <Panel
            as="section"
            aria-labelledby="bonus-list-title"
            className="flex flex-col lg:p-7"
          >
            <h2
              id="bonus-list-title"
              className="sr-only lg:not-sr-only lg:mb-5 lg:text-lg lg:font-bold lg:text-ink"
            >
              {t('cabinet.payouts.bonusList')}
            </h2>
            <StatList>
              <StatRow
                label={t('cabinet.bonuses.cashback')}
                value={units(bonuses.cashback)}
              />
              <StatRow
                label={t('cabinet.bonuses.invite')}
                value={units(bonuses.invite)}
              />
              <StatRow
                label={t('cabinet.bonuses.step')}
                value={units(bonuses.binary)}
              />
            </StatList>
            <p className="mt-5 border-t border-line pt-4 text-sm leading-6 text-muted lg:mt-auto">
              {note}
            </p>
          </Panel>
        </div>

        <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          <Panel as="section" aria-labelledby="branches-title">
            <h2
              id="branches-title"
              className="text-xl font-bold text-ink sm:text-2xl"
            >
              <Trans
                i18nKey="cabinet.payouts.branchTurnover"
                components={{ accent: <span className="text-primary" /> }}
              />
            </h2>
            <StatColumns
              className="mt-4"
              items={[
                {
                  label: t('cabinet.payouts.left'),
                  value: points(activity?.left_pv ?? '0'),
                },
                {
                  label: t('cabinet.payouts.right'),
                  value: points(activity?.right_pv ?? '0'),
                },
              ]}
            />
          </Panel>

          <Panel padding="none">
            <ul className="divide-y divide-line">
              <QuickLink
                href="/office/status"
                icon={UserRound}
                label={t('cabinet.payouts.yourStatus')}
                value={t(`office.status.ranks.${rankCode}`)}
                hint={user?.publicId ? `ID ${user.publicId}` : null}
              />
              <QuickLink
                href="/office/balance"
                icon={Wallet}
                label={t('cabinet.payouts.balances')}
                value={units(wallets.regular_balance ?? '0')}
                hint={`${t('commerce.gift_balance')}: ${units(wallets.gift_balance ?? '0')}`}
              />
            </ul>
          </Panel>
        </div>

        <Panel as="section" aria-labelledby="activity-title" className="lg:p-7">
          <h2
            id="activity-title"
            className="mb-4 text-xl font-bold text-ink sm:text-2xl lg:mb-6"
          >
            {t('cabinet.payouts.activity')}
          </h2>
          <ActivityVolumes
            activity={activity ? { ...activity, matched_pv: matchedPv } : null}
            period={period}
            periodLabel={isCurrent ? undefined : t('cabinet.payouts.period')}
            rankVolumes={isCurrent ? rankVolumes : null}
            showPending={isCurrent}
            wide
          />
          {!activity?.is_active && (
            <p className="mt-5 flex items-baseline justify-between gap-3 border-t border-line pt-4 text-[15px] text-muted">
              {t('commerce.remainingPv')}
              <strong className="text-lg font-extrabold text-ink tabular-nums">
                {points(remainingPv)}
              </strong>
            </p>
          )}
        </Panel>
      </div>
    </>
  );
}

function QuickLink({
  href,
  icon,
  label,
  value,
  hint,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="flex min-h-20 items-center gap-4 rounded-card px-5 py-4 transition-colors hover:bg-lavender-soft/60 sm:px-6"
      >
        <IconTile icon={icon} />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] text-muted">{label}</span>
          <span className="mt-0.5 block text-lg leading-snug font-bold break-words text-ink">
            {value}
          </span>
          {hint && (
            <span className="mt-0.5 block text-sm text-muted">{hint}</span>
          )}
        </span>
        <ChevronRight
          aria-hidden="true"
          size={22}
          strokeWidth={1.75}
          className="shrink-0 text-muted"
        />
      </Link>
    </li>
  );
}

function StaffHome() {
  const { t } = useTranslation();
  const { user } = useSession();
  const links: Array<{ href: string; label: string; icon: LucideIcon }> =
    user?.role === 'admin'
      ? [
          {
            href: '/office/admin/orders',
            label: t('commerce.orders'),
            icon: FileText,
          },
          {
            href: '/office/admin/packages',
            label: t('commerce.managePackages'),
            icon: Package,
          },
          {
            href: '/office/admin/bonuses',
            label: t('commerce.bonusReports'),
            icon: Gift,
          },
        ]
      : [
          {
            href: '/office/settings',
            label: t('office.navigation.settings'),
            icon: Settings,
          },
        ];

  return (
    <>
      <PageTitle subtitle={user?.publicId ? `ID ${user.publicId}` : null}>
        {t('office.home.welcome', { name: user?.firstName })}
      </PageTitle>
      <section aria-labelledby="staff-links-title">
        <h2
          id="staff-links-title"
          className="mb-4 text-xl font-bold text-ink sm:text-2xl"
        >
          {t('cabinet.staff.title')}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="flex min-h-20 items-center gap-4 rounded-card border border-line bg-surface px-5 py-4 transition-colors hover:border-line-strong"
              >
                <IconTile icon={link.icon} />
                <span className="min-w-0 flex-1 text-lg font-bold text-ink">
                  {link.label}
                </span>
                <ChevronRight
                  aria-hidden="true"
                  size={22}
                  strokeWidth={1.75}
                  className="shrink-0 text-muted"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
