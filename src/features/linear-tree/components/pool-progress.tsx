import { CheckCircle2, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/components/ui/cn';
import { formatOfficeDay } from '@/features/office/lib/period';
import { Panel } from '@/features/office/components/panel';
import { useFormatters } from '@/lib/format';

import type { PoolProgress as PoolProgressData } from '../types';

/** The pool bonus tiers of the tree root for the current 8th-to-7th period. */
export function PoolProgress({
  pool,
  isOwnTree,
}: {
  pool: PoolProgressData;
  isOwnTree: boolean;
}) {
  const { t } = useTranslation();
  const { points } = useFormatters();
  const lastDay = new Date(Date.parse(pool.periodEnd) - 1000);
  const branches = Array.from(
    { length: pool.branchesRequired },
    (_, index) => pool.largestBranches[index] ?? null,
  );

  return (
    <Panel padding="md" className="mb-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
            <Trophy aria-hidden="true" size={20} className="text-gold" />
            {t(
              isOwnTree
                ? 'office.linearTree.poolTitle'
                : 'office.linearTree.poolPartnerTitle',
            )}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {t('office.linearTree.poolPeriod', {
              from: formatOfficeDay(pool.periodStart),
              to: formatOfficeDay(lastDay),
            })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge size="sm" tone="lavender">
            {pool.status.name}
          </Badge>
          <Badge size="sm" tone={pool.isActive ? 'success' : 'muted'}>
            {t(pool.isActive ? 'commerce.active' : 'commerce.inactive')}
          </Badge>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-sm font-medium text-muted">
          {t('office.linearTree.largestBranches', {
            count: pool.branchesRequired,
          })}
        </p>
        <ol className="mt-2 grid grid-cols-3 gap-2">
          {branches.map((volume, index) => (
            <li
              key={index}
              className="rounded-control bg-lavender-soft px-3 py-2 text-center"
            >
              <span className="block text-xs text-muted">
                {t('office.linearTree.branch', { number: index + 1 })}
              </span>
              <span className="block text-[15px] font-bold text-ink">
                {volume === null ? '—' : points(volume)}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {pool.tiers.map((tier) => (
          <li
            key={tier.code}
            className={cn(
              'flex items-center justify-between gap-3 rounded-control border px-3 py-2.5',
              tier.qualified
                ? 'border-emerald-200 bg-emerald-50'
                : 'border-line bg-surface',
            )}
          >
            <span className="min-w-0">
              <span className="block text-[15px] font-bold text-ink">
                {tier.name} · {tier.rate.replace(/\.?0+$/, '')}%
              </span>
              <span className="block text-[13px] text-muted">
                {t('office.linearTree.tierRule', {
                  count: pool.branchesRequired,
                  volume: points(tier.minimum),
                })}
              </span>
            </span>
            {tier.qualified ? (
              <Badge size="sm" tone="success">
                <CheckCircle2 aria-hidden="true" size={14} />
                {t('office.linearTree.qualified')}
              </Badge>
            ) : !tier.statusReached ? (
              <Badge size="sm" tone="muted">
                {t('office.linearTree.statusRequired')}
              </Badge>
            ) : (
              <Badge size="sm" tone="gold">
                {t('office.linearTree.branchesProgress', {
                  done: tier.branchesReached,
                  count: pool.branchesRequired,
                })}
              </Badge>
            )}
          </li>
        ))}
      </ul>

      <p className="mt-3 text-[13px] leading-5 text-muted">
        {t('office.linearTree.poolHint')}
      </p>
    </Panel>
  );
}
