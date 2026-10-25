'use client';

import { useTranslation } from 'react-i18next';

import { AdminPageHeader } from '@/features/admin/components/panel';
import OrdersTable from '@/features/admin/orders/components/orders-table';
import type { OrdersResponse } from '@/features/admin/orders/types';
import { formatOfficeNumber } from '@/i18n/number';

/** Shop orders in the admin panel: filters and the orders table. */
export default function AdminOrdersPage({ orders, filters }: OrdersResponse) {
  const { t } = useTranslation();

  return (
    <>
      <AdminPageHeader
        title={t('admin.orders.title')}
        description={t('admin.orders.total', {
          total: formatOfficeNumber(orders.total),
        })}
      />

      <OrdersTable orders={orders} filters={filters} />
    </>
  );
}
