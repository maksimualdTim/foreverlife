'use client';

import { useState } from 'react';

import { Table } from '@heroui/react';
import { Coins } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { formatOfficeNumber } from '@/i18n/number';
import { useFormatters } from '@/lib/format';

import { Panel } from '../../components/panel';
import { formatAdminDate, formatAdminDateTime } from '../../format';
import UsersSearch from '../../users/components/users-search';
import { UsersPagination } from '../../users/components/users-pagination';
import type { BonusesResponse, BonusReportType, BonusRow } from '../types';
import { useReportQuery } from '../use-report-query';
import {
  LegacyBadge,
  ReportEmpty,
  ReportFilters,
  ReportSection,
  SummaryTiles,
  UserCell,
} from './report-parts';

function StatusBadge({ paid }: { paid: boolean }) {
  const { t } = useTranslation();

  return (
    <Badge tone={paid ? 'success' : 'gold'} size="sm">
      {t(paid ? 'admin.reports.paid' : 'admin.reports.unpaid')}
    </Badge>
  );
}

function BonusTitle({ row, type }: { row: BonusRow; type: BonusReportType }) {
  const { t } = useTranslation();

  return (
    <>
      <span className="block font-bold text-ink">
        {row.title ?? t(`admin.reports.bonuses.${type}.name`)}
      </span>
      {row.counterparty && (
        <span className="block text-[13px] text-muted">
          {t('admin.reports.bonuses.from', { name: row.counterparty })}
        </span>
      )}
      {row.period && (
        <span className="block text-[13px] text-muted tabular-nums">
          {t('admin.reports.bonuses.period', {
            from: formatAdminDate(row.period.starts_at),
            to: formatAdminDate(row.period.ends_at),
          })}
        </span>
      )}
      {row.source === 'legacy' && <LegacyBadge />}
    </>
  );
}

/** Hamkor (stored as invite), cashback and step bonuses: legacy rows and monthly payouts. */
export default function BonusesTable({
  type,
  bonuses,
  total_amount,
  filters,
}: BonusesResponse & { type: BonusReportType }) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const query = useReportQuery();
  const [searchKey, setSearchKey] = useState(0);
  const filtered = Boolean(filters.q);

  const reset = () => {
    setSearchKey((key) => key + 1);
    query.reset();
  };

  return (
    <>
      <ReportFilters
        label={t('admin.reports.filters')}
        columns="xl:grid-cols-[minmax(0,32rem)]"
        onReset={filtered ? reset : undefined}
      >
        <UsersSearch
          key={searchKey}
          initialValue={filters.q ?? ''}
          onSearch={(q) => query.set({ q })}
        />
      </ReportFilters>

      <SummaryTiles
        items={[
          {
            label: t('admin.reports.records'),
            value: formatOfficeNumber(bonuses.total),
          },
          { label: t('admin.reports.amount'), value: units(total_amount) },
        ]}
      />

      <ReportSection label={t('admin.reports.list')} loading={query.loading}>
        {bonuses.data.length === 0 ? (
          <ReportEmpty icon={Coins} filtered={filtered} onReset={reset} />
        ) : (
          <>
            <Table className="hidden md:block">
              <Table.ScrollContainer>
                <Table.Content
                  aria-label={t('admin.reports.list')}
                  className="min-w-[900px] text-sm"
                >
                  <Table.Header>
                    <Table.Column isRowHeader>
                      {t('admin.reports.columns.user')}
                    </Table.Column>
                    <Table.Column>
                      {t('admin.reports.columns.title')}
                    </Table.Column>
                    <Table.Column className="text-right">
                      {t('admin.reports.columns.payment')}
                    </Table.Column>
                    <Table.Column>
                      {t('admin.reports.columns.status')}
                    </Table.Column>
                    <Table.Column>
                      {t('admin.reports.columns.time')}
                    </Table.Column>
                  </Table.Header>
                  <Table.Body items={bonuses.data}>
                    {(row) => (
                      <Table.Row id={row.id}>
                        <Table.Cell>
                          <UserCell user={row.user} />
                        </Table.Cell>
                        <Table.Cell>
                          <BonusTitle row={row} type={type} />
                        </Table.Cell>
                        <Table.Cell className="text-right font-bold whitespace-nowrap text-ink tabular-nums">
                          {units(row.amount)}
                        </Table.Cell>
                        <Table.Cell>
                          <StatusBadge paid={row.is_paid} />
                        </Table.Cell>
                        <Table.Cell className="whitespace-nowrap text-muted tabular-nums">
                          {formatAdminDateTime(row.occurred_at)}
                        </Table.Cell>
                      </Table.Row>
                    )}
                  </Table.Body>
                </Table.Content>
              </Table.ScrollContainer>
            </Table>

            <ul className="grid gap-3 md:hidden">
              {bonuses.data.map((row) => (
                <li key={row.id}>
                  <Panel padding="md">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 text-sm">
                        <UserCell user={row.user} />
                      </div>
                      <span className="text-lg font-extrabold text-ink tabular-nums">
                        {units(row.amount)}
                      </span>
                    </div>
                    <div className="mt-2 text-sm">
                      <BonusTitle row={row} type={type} />
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-2 text-[13px] text-muted tabular-nums">
                      <StatusBadge paid={row.is_paid} />
                      {formatAdminDateTime(row.occurred_at)}
                    </div>
                  </Panel>
                </li>
              ))}
            </ul>
          </>
        )}

        <UsersPagination users={bonuses} onPage={query.page} />
      </ReportSection>
    </>
  );
}
