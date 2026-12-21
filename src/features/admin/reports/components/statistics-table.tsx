'use client';

import { Table } from '@heroui/react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';
import { SelectField } from '@/features/auth/components/form-field';
import { formatOfficeNumber } from '@/i18n/number';
import { useFormatters } from '@/lib/format';

import { Panel } from '../../components/panel';
import {
  STATISTICS_MONEY_COLUMNS,
  type StatisticsResponse,
  type StatisticsRow,
} from '../types';
import { useReportQuery } from '../use-report-query';
import { ReportFilters, ReportSection, SummaryTiles } from './report-parts';

const COLUMNS = ['users', ...STATISTICS_MONEY_COLUMNS] as const;

/** «Общая статистика»: the legacy monthly table with year and country filters. */
export default function StatisticsTable({
  year,
  market,
  years,
  months,
  totals,
}: StatisticsResponse) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const query = useReportQuery();

  const value = (row: StatisticsRow, column: (typeof COLUMNS)[number]) =>
    column === 'users' ? formatOfficeNumber(row.users) : units(row[column]);

  return (
    <>
      <ReportFilters
        label={t('admin.reports.filters')}
        columns="xl:grid-cols-[repeat(2,minmax(0,16rem))]"
      >
        <SelectField
          label={t('admin.reports.year')}
          value={String(year)}
          onChange={(event) => query.set({ year: event.target.value })}
        >
          {years.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={t('admin.reports.market')}
          value={market ?? ''}
          onChange={(event) => query.set({ market: event.target.value })}
        >
          <option value="">{t('admin.reports.allMarkets')}</option>
          <option value="UZ">{t('admin.markets.UZ')}</option>
          <option value="KZ">{t('admin.markets.KZ')}</option>
        </SelectField>
      </ReportFilters>

      <SummaryTiles
        items={[
          {
            label: t('admin.reports.statistics.columns.users'),
            value: formatOfficeNumber(totals.users),
          },
          {
            label: t('admin.reports.statistics.columns.invite'),
            value: units(totals.invite),
          },
          {
            label: t('admin.reports.statistics.columns.step'),
            value: units(totals.step),
          },
          {
            label: t('admin.reports.statistics.columns.cashback'),
            value: units(totals.cashback),
          },
          {
            label: t('admin.reports.statistics.columns.pool'),
            value: units(totals.pool),
          },
          {
            label: t('admin.reports.statistics.columns.packages'),
            value: units(totals.packages),
          },
          {
            label: t('admin.reports.statistics.columns.upgrades'),
            value: units(totals.upgrades),
          },
          {
            label: t('admin.reports.statistics.columns.turnover'),
            value: units(totals.turnover),
          },
          {
            label: t('admin.reports.statistics.columns.cards'),
            value: units(totals.cards),
          },
        ]}
      />

      <ReportSection
        label={t('admin.reports.statistics.list')}
        loading={query.loading}
      >
        <Table className="hidden md:block">
          <Table.ScrollContainer>
            <Table.Content
              aria-label={t('admin.reports.statistics.list')}
              className="min-w-[1600px] text-sm"
            >
              <Table.Header>
                <Table.Column className="w-12">
                  {t('admin.reports.statistics.columns.number')}
                </Table.Column>
                <Table.Column isRowHeader>
                  {t('admin.reports.statistics.columns.month')}
                </Table.Column>
                {COLUMNS.map((column) => (
                  <Table.Column key={column} className="text-right">
                    {t(`admin.reports.statistics.columns.${column}`)}
                  </Table.Column>
                ))}
              </Table.Header>
              <Table.Body
                items={[
                  ...months.map((row) => ({ ...row, id: String(row.month) })),
                  { ...totals, month: 0, id: 'total' },
                ]}
              >
                {(row) => (
                  <Table.Row
                    id={row.id}
                    className={cn(row.month === 0 && 'bg-canvas font-bold')}
                  >
                    <Table.Cell className="text-muted tabular-nums">
                      {row.month === 0
                        ? ''
                        : String(row.month).padStart(2, '0')}
                    </Table.Cell>
                    <Table.Cell className="font-bold whitespace-nowrap text-ink">
                      {row.month === 0
                        ? t('admin.reports.statistics.total')
                        : t(`admin.reports.months.${row.month}`)}
                    </Table.Cell>
                    {COLUMNS.map((column) => (
                      <Table.Cell
                        key={column}
                        className="text-right whitespace-nowrap tabular-nums"
                      >
                        {value(row, column)}
                      </Table.Cell>
                    ))}
                  </Table.Row>
                )}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>

        <ul className="grid gap-3 md:hidden">
          {months.map((row) => (
            <li key={row.month}>
              <Panel padding="md">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-ink">
                    {t(`admin.reports.months.${row.month}`)}
                  </p>
                  <span className="text-[13px] text-muted tabular-nums">
                    #{String(row.month).padStart(2, '0')}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px]">
                  {COLUMNS.map((column) => (
                    <div key={column} className="contents">
                      <dt className="text-muted">
                        {t(`admin.reports.statistics.columns.${column}`)}
                      </dt>
                      <dd className="text-right font-bold text-ink tabular-nums">
                        {value(row, column)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Panel>
            </li>
          ))}
        </ul>
      </ReportSection>
    </>
  );
}
