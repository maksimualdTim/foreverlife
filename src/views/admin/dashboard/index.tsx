'use client';

import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';
import {
  AdminPageHeader,
  Panel,
  PanelHeader,
} from '@/features/admin/components/panel';
import { AdminBalanceCard } from '@/features/admin/dashboard/components/admin-balance-card';
import type {
  DashboardResponse,
  Figure,
  ProgramSales,
} from '@/features/admin/dashboard/types';
import {
  ReportFilters,
  ReportSection,
  SummaryTiles,
} from '@/features/admin/reports/components/report-parts';
import { useReportQuery } from '@/features/admin/reports/use-report-query';
import { SelectField, TextField } from '@/features/auth/components/form-field';
import { formatOfficeNumber } from '@/i18n/number';
import { useFormatters } from '@/lib/format';

function FigureRow({
  label,
  figure,
  hint,
}: {
  label: string;
  figure: Figure;
  hint?: string;
}) {
  const { units } = useFormatters();

  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="text-[15px] text-ink">
        {label}
        {hint && (
          <span className="mt-0.5 block text-[13px] leading-5 text-muted">
            {hint}
          </span>
        )}
      </dt>
      <dd className="shrink-0 text-right tabular-nums">
        <span className="block font-bold text-ink">{units(figure.amount)}</span>
        <span className="block text-[13px] text-muted">
          × {formatOfficeNumber(figure.count)}
        </span>
      </dd>
    </div>
  );
}

function ProgramCard({
  program,
  activations,
}: {
  program: ProgramSales;
  /** Start only: activations by separate products. */
  activations?: Figure;
}) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const hasPackages = program.purchases.count > 0 || program.upgrades.count > 0;

  return (
    <Panel as="article" className="flex flex-col">
      <h3 className="text-xl font-extrabold text-primary-deep">
        {t(`admin.dashboard.programs.${program.code}`)}
      </h3>
      <dl className="mt-2 flex-1 divide-y divide-line">
        {activations && (
          <FigureRow
            label={t('admin.dashboard.activations')}
            hint={t('admin.dashboard.activationsHint')}
            figure={activations}
          />
        )}
        {/* Start is no longer sold as a package: only its history has any. */}
        {(!activations || hasPackages) && (
          <>
            <FigureRow
              label={t(
                activations
                  ? 'admin.dashboard.legacyPurchases'
                  : 'admin.dashboard.purchases',
              )}
              figure={program.purchases}
            />
            <FigureRow
              label={t('admin.dashboard.upgrades')}
              figure={program.upgrades}
            />
          </>
        )}
      </dl>
      {(!activations || hasPackages) && (
        <p className="mt-2 flex items-baseline justify-between gap-4 border-t border-line-strong pt-4">
          <span className="text-[15px] text-muted">
            {t('admin.dashboard.programTotal')}
          </span>
          <strong className="text-xl font-extrabold text-ink tabular-nums">
            {units(program.total)}
          </strong>
        </p>
      )}
    </Panel>
  );
}

/** «Главная»: the legacy dashboard summary by program, products and totals. */
export default function AdminDashboard({
  balance,
  filters,
  programs,
  start_activations: startActivations,
  products,
  forever_plus: foreverPlus,
  fees,
  gift_orders: giftOrders,
  totals,
}: DashboardResponse) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const query = useReportQuery();
  const filtered = Object.keys(filters).length > 0;
  const visiblePrograms = programs.filter(
    (program) =>
      program.code !== 'other' ||
      program.purchases.count > 0 ||
      program.upgrades.count > 0,
  );

  return (
    <>
      <AdminPageHeader
        title={t('admin.dashboard.title')}
        description={t('admin.dashboard.description')}
      />

      <AdminBalanceCard balance={balance} />

      <ReportFilters
        label={t('admin.reports.filters')}
        columns="xl:grid-cols-[repeat(3,minmax(0,16rem))]"
        onReset={filtered ? () => query.reset() : undefined}
      >
        <TextField
          type="date"
          label={t('admin.reports.travelers.from')}
          value={filters.from ?? ''}
          max={filters.to}
          onChange={(event) => query.set({ from: event.target.value })}
        />
        <TextField
          type="date"
          label={t('admin.reports.travelers.to')}
          value={filters.to ?? ''}
          min={filters.from}
          onChange={(event) => query.set({ to: event.target.value })}
        />
        <SelectField
          label={t('admin.reports.market')}
          value={filters.market ?? ''}
          onChange={(event) => query.set({ market: event.target.value })}
        >
          <option value="">{t('admin.reports.allMarkets')}</option>
          <option value="UZ">{t('admin.markets.UZ')}</option>
          <option value="KZ">{t('admin.markets.KZ')}</option>
        </SelectField>
      </ReportFilters>

      <ReportSection
        label={t('admin.dashboard.summary')}
        loading={query.loading}
      >
        <Panel tone="lavender">
          <p className="text-[15px] text-primary-deep">
            {t('admin.dashboard.turnover')}
          </p>
          <p className="mt-1 text-[2rem] leading-tight font-extrabold text-ink tabular-nums sm:text-[2.5rem]">
            {units(totals.turnover)}
          </p>
        </Panel>
        <SummaryTiles
          items={[
            {
              label: t('admin.dashboard.programsTotal'),
              value: units(totals.programs),
            },
            {
              label: t('admin.dashboard.productsTotal'),
              value: units(totals.products),
            },
            {
              label: t('admin.dashboard.foreverPlus'),
              value: units(totals.forever_plus),
            },
            { label: t('admin.dashboard.fees'), value: units(totals.fees) },
          ]}
        />

        <section aria-labelledby="dashboard-programs" className="mt-8">
          <PanelHeader
            id="dashboard-programs"
            title={t('admin.dashboard.programsTitle')}
            description={t('admin.dashboard.programsDescription')}
          />
          <div
            className={cn(
              'grid gap-4 md:grid-cols-2',
              visiblePrograms.length === 3
                ? 'xl:grid-cols-3'
                : '2xl:grid-cols-4',
            )}
          >
            {visiblePrograms.map((program) => (
              <ProgramCard
                key={program.code}
                program={program}
                activations={
                  program.code === 'start' ? startActivations : undefined
                }
              />
            ))}
          </div>
          <SummaryTiles
            items={[
              {
                label: t('admin.dashboard.purchasesTotal'),
                value: units(totals.purchases.amount),
              },
              {
                label: t('admin.dashboard.purchasesCount'),
                value: formatOfficeNumber(totals.purchases.count),
              },
              {
                label: t('admin.dashboard.upgradesTotal'),
                value: units(totals.upgrades.amount),
              },
              {
                label: t('admin.dashboard.upgradesCount'),
                value: formatOfficeNumber(totals.upgrades.count),
              },
            ]}
          />
        </section>

        <section aria-labelledby="dashboard-products" className="mt-8">
          <PanelHeader
            id="dashboard-products"
            title={t('admin.dashboard.productsTitle')}
            description={t('admin.dashboard.productsDescription')}
          />
          <div className="grid gap-4 md:grid-cols-2">
            {(['regular', 'gift'] as const).map((wallet) => (
              <Panel key={wallet} as="article">
                <h3 className="font-bold text-ink">
                  {t(`admin.dashboard.wallets.${wallet}`)}
                </h3>
                <p className="mt-2 text-2xl font-extrabold text-ink tabular-nums">
                  {units(products[wallet].amount)}
                </p>
                <p className="mt-1 text-[15px] text-muted tabular-nums">
                  {t('admin.dashboard.orders')}:{' '}
                  {formatOfficeNumber(products[wallet].orders)} ·{' '}
                  {t('admin.dashboard.quantity')}:{' '}
                  {formatOfficeNumber(products[wallet].quantity)}
                </p>
              </Panel>
            ))}
          </div>
        </section>

        <section aria-labelledby="dashboard-other" className="mt-8">
          <PanelHeader
            id="dashboard-other"
            title={t('admin.dashboard.otherTitle')}
          />
          <Panel padding="md">
            <dl className="divide-y divide-line">
              <FigureRow
                label={t('admin.dashboard.foreverPlus')}
                figure={foreverPlus}
              />
              <FigureRow label={t('admin.dashboard.fees')} figure={fees} />
              <FigureRow
                label={t('admin.dashboard.giftOrders')}
                hint={t('admin.dashboard.giftOrdersHint')}
                figure={giftOrders}
              />
            </dl>
          </Panel>
        </section>
      </ReportSection>
    </>
  );
}
