'use client';

import { useState } from 'react';

import { Table } from '@heroui/react';
import { Award } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { SelectField } from '@/features/auth/components/form-field';
import { formatOfficeNumber } from '@/i18n/number';

import { Panel } from '../../components/panel';
import { formatAdminDateTime } from '../../format';
import { RANK_CODES, RANK_VALUES, rankCode } from '../../users/labels';
import UsersSearch from '../../users/components/users-search';
import { UsersPagination } from '../../users/components/users-pagination';
import type { RanksResponse } from '../types';
import { useReportQuery } from '../use-report-query';
import {
  ReportEmpty,
  ReportFilters,
  ReportSection,
  SummaryTiles,
  UserCell,
} from './report-parts';

const LIMITS = [20, 50, 100, 200];

function RankBadge({ rank }: { rank: number }) {
  const { t } = useTranslation();

  return (
    <Badge tone={rank >= 2 ? 'gold' : 'lavender'} size="sm">
      {t(`admin.ranks.${rankCode(rank)}`)}
    </Badge>
  );
}

/** «Статус пользователя»: partners by current rank and when it was awarded. */
export default function RanksTable({ users, filters }: RanksResponse) {
  const { t } = useTranslation();
  const query = useReportQuery();
  const [searchKey, setSearchKey] = useState(0);
  const filtered = filters.rank !== undefined || Boolean(filters.q);

  const reset = () => {
    setSearchKey((key) => key + 1);
    query.reset(['limit']);
  };

  return (
    <>
      <ReportFilters
        label={t('admin.reports.filters')}
        columns="xl:grid-cols-[minmax(0,14rem)_minmax(0,1.6fr)_minmax(0,10rem)]"
        onReset={filtered ? reset : undefined}
      >
        <SelectField
          label={t('admin.reports.ranks.rank')}
          value={filters.rank === undefined ? '' : String(filters.rank)}
          onChange={(event) => query.set({ rank: event.target.value })}
        >
          <option value="">{t('admin.reports.ranks.allRanks')}</option>
          {RANK_VALUES.filter((value) => value >= 0).map((value) => (
            <option key={value} value={value}>
              {t(`admin.ranks.${RANK_CODES[value]}`)}
            </option>
          ))}
        </SelectField>
        <UsersSearch
          key={searchKey}
          initialValue={filters.q ?? ''}
          onSearch={(q) => query.set({ q })}
        />
        <SelectField
          label={t('admin.reports.ranks.limit')}
          value={String(filters.limit ?? 50)}
          onChange={(event) => query.set({ limit: event.target.value })}
        >
          {LIMITS.map((limit) => (
            <option key={limit} value={limit}>
              {limit}
            </option>
          ))}
        </SelectField>
      </ReportFilters>

      <SummaryTiles
        items={[
          {
            label: t('admin.reports.found'),
            value: formatOfficeNumber(users.total),
          },
        ]}
      />

      <ReportSection label={t('admin.reports.list')} loading={query.loading}>
        {users.data.length === 0 ? (
          <ReportEmpty icon={Award} filtered={filtered} onReset={reset} />
        ) : (
          <>
            <Table className="hidden md:block">
              <Table.ScrollContainer>
                <Table.Content
                  aria-label={t('admin.reports.list')}
                  className="min-w-[760px] text-sm"
                >
                  <Table.Header>
                    <Table.Column isRowHeader>
                      {t('admin.reports.columns.user')}
                    </Table.Column>
                    <Table.Column>{t('admin.reports.ranks.rank')}</Table.Column>
                    <Table.Column>
                      {t('admin.reports.ranks.awardedAt')}
                    </Table.Column>
                  </Table.Header>
                  <Table.Body
                    items={users.data.map((row) => ({
                      ...row,
                      id: row.user.public_id,
                    }))}
                  >
                    {(row) => (
                      <Table.Row id={row.id}>
                        <Table.Cell>
                          <UserCell user={row.user} />
                        </Table.Cell>
                        <Table.Cell>
                          <RankBadge rank={row.rank} />
                        </Table.Cell>
                        <Table.Cell className="whitespace-nowrap text-muted tabular-nums">
                          {formatAdminDateTime(row.awarded_at)}
                        </Table.Cell>
                      </Table.Row>
                    )}
                  </Table.Body>
                </Table.Content>
              </Table.ScrollContainer>
            </Table>

            <ul className="grid gap-3 md:hidden">
              {users.data.map((row) => (
                <li key={row.user.public_id}>
                  <Panel padding="md">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 text-sm">
                        <UserCell user={row.user} />
                      </div>
                      <RankBadge rank={row.rank} />
                    </div>
                    <p className="mt-2 text-[13px] text-muted">
                      {t('admin.reports.ranks.awardedAt')}:{' '}
                      <span className="font-bold text-ink tabular-nums">
                        {formatAdminDateTime(row.awarded_at)}
                      </span>
                    </p>
                  </Panel>
                </li>
              ))}
            </ul>
          </>
        )}

        <UsersPagination users={users} onPage={query.page} />
      </ReportSection>
    </>
  );
}
