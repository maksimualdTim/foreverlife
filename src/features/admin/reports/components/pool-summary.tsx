'use client';

import { useTranslation } from 'react-i18next';

import { formatOfficeNumber } from '@/i18n/number';
import { useFormatters } from '@/lib/format';

import { Panel, PanelHeader } from '../../components/panel';
import { formatAdminDate } from '../../format';
import type { PoolBonusesResponse, PoolMarket, PoolTierRow } from '../types';
import { SummaryTiles } from './report-parts';

function periodLabel(period: { starts_at: string; ends_at: string }) {
  return `${formatAdminDate(period.starts_at)} — ${formatAdminDate(
    new Date(Date.parse(period.ends_at) - 1000).toISOString(),
  )}`;
}

function TiersTable({ tiers }: { tiers: PoolTierRow[] }) {
  const { t } = useTranslation();
  const { units, points } = useFormatters();
  const head = 'px-3 py-2 text-left text-[13px] font-medium text-muted';
  const cell = 'px-3 py-2 tabular-nums';

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="border-b border-line">
          <tr>
            <th className={head}>{t('admin.reports.pool.tier')}</th>
            <th className={head}>{t('admin.reports.pool.rule')}</th>
            <th className={`${head} text-right`}>
              {t('admin.reports.pool.rate')}
            </th>
            <th className={`${head} text-right`}>
              {t('admin.reports.pool.fund')}
            </th>
            <th className={`${head} text-right`}>
              {t('admin.reports.pool.participants')}
            </th>
            <th className={`${head} text-right`}>
              {t('admin.reports.pool.share')}
            </th>
          </tr>
        </thead>
        <tbody>
          {tiers.map((tier) => (
            <tr key={tier.code} className="border-b border-line last:border-0">
              <td className={`${cell} font-bold text-ink`}>{tier.name}</td>
              <td className={`${cell} text-muted`}>
                {t('admin.reports.pool.ruleValue', {
                  volume: points(tier.minimum),
                })}
              </td>
              <td className={`${cell} text-right`}>
                {tier.rate.replace(/\.?0+$/, '')}%
              </td>
              <td className={`${cell} text-right`}>{units(tier.fund)}</td>
              <td className={`${cell} text-right`}>
                {formatOfficeNumber(tier.participants)}
              </td>
              <td className={`${cell} text-right font-bold text-ink`}>
                {tier.participants > 0 ? units(tier.share) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The funds under their turnover: one table for both countries together, or one per country in accruals that kept them apart. */
function MarketFunds({ markets }: { markets: PoolMarket[] }) {
  const { t } = useTranslation();
  const { points } = useFormatters();

  return (
    <div className="grid gap-5">
      {markets.map(({ market, company_pv, tiers }) => (
        <section key={market ?? 'all'}>
          <h3 className="mb-1 font-bold text-ink">
            {t('admin.reports.pool.marketTitle', {
              market: market
                ? t(`admin.markets.${market}`)
                : t('admin.reports.pool.bothMarkets'),
              pv: points(company_pv),
            })}
          </h3>
          <TiersTable tiers={tiers} />
        </section>
      ))}
    </div>
  );
}

/** Pool bonus funds: the open period's projection and every past accrual on the 8th. */
export default function PoolSummary({
  current,
  runs,
  total_paid,
}: PoolBonusesResponse) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const expected = current.markets
    .flatMap(({ tiers }) => tiers)
    .reduce((sum, tier) => sum + tier.participants, 0);

  return (
    <>
      <SummaryTiles
        items={[
          {
            label: t('admin.reports.pool.totalPaid'),
            value: units(total_paid),
          },
          {
            label: t('admin.reports.pool.currentParticipants'),
            value: formatOfficeNumber(expected),
          },
          {
            label: t('admin.reports.pool.runs'),
            value: formatOfficeNumber(runs.length),
          },
        ]}
      />

      <Panel as="section" padding="md" className="mt-5">
        <PanelHeader
          title={t('admin.reports.pool.currentTitle')}
          description={t('admin.reports.pool.currentDescription', {
            period: periodLabel(current.period),
          })}
        />
        <MarketFunds markets={current.markets} />
      </Panel>

      {runs.map((run) => (
        <Panel key={run.run_at} as="section" padding="md" className="mt-5">
          <PanelHeader
            title={t('admin.reports.pool.runTitle', {
              period: periodLabel(run.period),
            })}
            description={t('admin.reports.pool.runDescription', {
              date: formatAdminDate(run.run_at),
              paid: units(run.paid),
              recipients: formatOfficeNumber(run.recipients),
            })}
          />
          <MarketFunds markets={run.markets} />
        </Panel>
      ))}
    </>
  );
}
