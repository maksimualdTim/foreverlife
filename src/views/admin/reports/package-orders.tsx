'use client';

import { useTranslation } from 'react-i18next';

import { AdminPageHeader } from '@/features/admin/components/panel';
import PackageOrdersTable from '@/features/admin/reports/components/package-orders-table';
import type { PackageOrdersResponse } from '@/features/admin/reports/types';

export default function ReportPackageOrders({
  kind,
  ...props
}: PackageOrdersResponse & { kind: 'packages' | 'upgrades' }) {
  const { t } = useTranslation();

  return (
    <>
      <AdminPageHeader
        title={t(`admin.reports.${kind}.title`)}
        description={t(`admin.reports.${kind}.description`)}
      />
      <PackageOrdersTable {...props} />
    </>
  );
}
