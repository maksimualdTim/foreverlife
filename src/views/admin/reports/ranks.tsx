'use client';

import { useTranslation } from 'react-i18next';

import { AdminPageHeader } from '@/features/admin/components/panel';
import RanksTable from '@/features/admin/reports/components/ranks-table';
import type { RanksResponse } from '@/features/admin/reports/types';

export default function ReportRanks(props: RanksResponse) {
  const { t } = useTranslation();

  return (
    <>
      <AdminPageHeader
        title={t('admin.reports.ranks.title')}
        description={t('admin.reports.ranks.description')}
      />
      <RanksTable {...props} />
    </>
  );
}
