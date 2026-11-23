'use client';

import { useState } from 'react';

import { Table } from '@heroui/react';
import { PackageCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { SelectField } from '@/features/auth/components/form-field';
import { formatOfficeNumber } from '@/i18n/number';
import { useFormatters } from '@/lib/format';

import { Panel } from '../../components/panel';
import { formatAdminDateTime } from '../../format';
import UsersSearch from '../../users/components/users-search';
import { UsersPagination } from '../../users/components/users-pagination';
import type { PackageOrderRow, PackageOrdersResponse } from '../types';
import { useReportQuery } from '../use-report-query';
import {
  LegacyBadge,
  ReportEmpty,
  ReportFilters,
  ReportSection,
  SummaryTiles,
  UserCell,
} from './report-parts';

function OrderNumber({ row }: { row: PackageOrderRow }) {
  return (
    <span className="flex flex-col items-start gap-1">
      <span className="font-bold whitespace-nowrap text-ink tabular-nums">
        {row.legacy_id ?? row.order_id}
      </span>
      {row.legacy_id !== null && <LegacyBadge />}
    </span>
  );
}

function PackageName({ row }: { row: PackageOrderRow }) {
  const { t } = useTranslation();

  return (
    <>
      <span className="block font-bold text-ink">{row.package}</span>
      {row.name !== row.package && (
        <span className="block text-[13px] text-muted">{row.name}</span>
      )}
      {row.wallet === 'gift_balance' && (
        <Badge tone="gold" size="sm">
          {t('commerce.gift_balance')}
        </Badge>
      )}
    </>
  );
}

/** «Приобретённые пакеты» / «Обновлённые пакеты»: legacy za rows and new orders. */
export default function PackageOrdersTable({
  orders,
  packages,
  total_amount,
  filters,
}: PackageOrdersResponse) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const query = useReportQuery();
  const [searchKey, setSearchKey] = useState(0);
  const filtered = Boolean(filters.q || filters.package);

  const reset = () => {
    setSearchKey((key) => key + 1);
    query.reset();
  };

  return (
    <>
      <ReportFilters
        label={t('admin.reports.filters')}
        columns="xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"
        onReset={filtered ? reset : undefined}
      >
        <UsersSearch
          key={searchKey}
          initialValue={filters.q ?? ''}
          onSearch={(q) => query.set({ q })}
        />
        <SelectField
          label={t('admin.reports.package')}
          value={filters.package ?? ''}
          onChange={(event) => query.set({ package: event.target.value })}
        >
          <option value="">{t('admin.reports.allPackages')}</option>
          {packages.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </SelectField>
      </ReportFilters>

      <SummaryTiles
        items={[
          {
            label: t('admin.reports.records'),
            value: formatOfficeNumber(orders.total),
          },
          { label: t('admin.reports.amount'), value: units(total_amount) },
        ]}
      />

      <ReportSection label={t('admin.reports.list')} loading={query.loading}>
        {orders.data.length === 0 ? (
          <ReportEmpty
            icon={PackageCheck}
            filtered={filtered}
            onReset={reset}
          />
        ) : (
          <>
            <Table className="hidden md:block">
              <Table.ScrollContainer>
                <Table.Content
                  aria-label={t('admin.reports.list')}
                  className="min-w-[860px] text-sm"
                >
                  <Table.Header>
                    <Table.Column>
                      {t('admin.reports.columns.number')}
                    </Table.Column>
                    <Table.Column>
                      {t('admin.reports.columns.package')}
                    </Table.Column>
                    <Table.Column className="text-right">
                      {t('admin.reports.columns.amount')}
                    </Table.Column>
                    <Table.Column isRowHeader>
                      {t('admin.reports.columns.user')}
                    </Table.Column>
                    <Table.Column>
                      {t('admin.reports.columns.time')}
                    </Table.Column>
                  </Table.Header>
                  <Table.Body items={orders.data}>
                    {(row) => (
                      <Table.Row id={row.id}>
                        <Table.Cell>
                          <OrderNumber row={row} />
                        </Table.Cell>
                        <Table.Cell>
                          <PackageName row={row} />
                        </Table.Cell>
                        <Table.Cell className="text-right font-bold whitespace-nowrap text-ink tabular-nums">
                          {units(row.amount)}
                        </Table.Cell>
                        <Table.Cell>
                          <UserCell user={row.user} />
                        </Table.Cell>
                        <Table.Cell className="whitespace-nowrap text-muted tabular-nums">
                          {formatAdminDateTime(row.created_at)}
                        </Table.Cell>
                      </Table.Row>
                    )}
                  </Table.Body>
                </Table.Content>
              </Table.ScrollContainer>
            </Table>

            <ul className="grid gap-3 md:hidden">
              {orders.data.map((row) => (
                <li key={row.id}>
                  <Panel padding="md">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <PackageName row={row} />
                      </div>
                      <span className="text-lg font-extrabold text-ink tabular-nums">
                        {units(row.amount)}
                      </span>
                    </div>
                    <div className="mt-2 text-sm">
                      <UserCell user={row.user} />
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-2 text-[13px] text-muted tabular-nums">
                      <OrderNumber row={row} />
                      {formatAdminDateTime(row.created_at)}
                    </div>
                  </Panel>
                </li>
              ))}
            </ul>
          </>
        )}

        <UsersPagination users={orders} onPage={query.page} />
      </ReportSection>
    </>
  );
}
