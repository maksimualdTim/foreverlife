'use client';

import { useTranslation } from 'react-i18next';

import { AdminPageHeader } from '@/features/admin/components/panel';
import BonusesTable from '@/features/admin/reports/components/bonuses-table';
import PoolSummary from '@/features/admin/reports/components/pool-summary';
import type {
  BonusesResponse,
  PoolBonusesResponse,
} from '@/features/admin/reports/types';

export default function ReportPoolBonuses({
  summary,
  payouts,
}: {
  summary: PoolBonusesResponse;
  payouts: BonusesResponse;
}) {
  const { t } = useTranslation();

  return (
    <>
      <AdminPageHeader
        title={t('admin.reports.bonuses.pool.title')}
        description={t('admin.reports.bonuses.pool.description')}
      />
      <PoolSummary {...summary} />
      <h2 className="mt-8 text-lg font-bold text-ink">
        {t('admin.reports.pool.payouts')}
      </h2>
      <BonusesTable type="pool" {...payouts} />
    </>
  );
}
