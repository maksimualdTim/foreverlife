'use client';

import { useTranslation } from 'react-i18next';

import { AdminPageHeader } from '@/features/admin/components/panel';
import BonusesTable from '@/features/admin/reports/components/bonuses-table';
import type {
  BonusesResponse,
  BonusReportType,
} from '@/features/admin/reports/types';

export default function ReportBonuses(
  props: BonusesResponse & { type: BonusReportType },
) {
  const { t } = useTranslation();

  return (
    <>
      <AdminPageHeader
        title={t(`admin.reports.bonuses.${props.type}.title`)}
        description={t(`admin.reports.bonuses.${props.type}.description`)}
      />
      <BonusesTable {...props} />
    </>
  );
}
