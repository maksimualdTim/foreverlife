'use client';

import { useTranslation } from 'react-i18next';

import { AdminPageHeader } from '@/features/admin/components/panel';
import TravelersTable from '@/features/admin/reports/components/travelers-table';
import type { TravelersResponse } from '@/features/admin/reports/types';

export default function ReportTravelers(props: TravelersResponse) {
  const { t } = useTranslation();

  return (
    <>
      <AdminPageHeader
        title={t('admin.reports.travelers.title')}
        description={t('admin.reports.travelers.description')}
      />
      <TravelersTable {...props} />
    </>
  );
}
