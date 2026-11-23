'use client';

import { useTranslation } from 'react-i18next';

import { AdminPageHeader } from '@/features/admin/components/panel';
import StatisticsTable from '@/features/admin/reports/components/statistics-table';
import type { StatisticsResponse } from '@/features/admin/reports/types';

export default function ReportStatistics(props: StatisticsResponse) {
  const { t } = useTranslation();

  return (
    <>
      <AdminPageHeader
        title={t('admin.reports.statistics.title')}
        description={t('admin.reports.statistics.description', {
          year: props.year,
        })}
      />
      <StatisticsTable {...props} />
    </>
  );
}
