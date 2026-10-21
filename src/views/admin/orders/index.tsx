'use client';

import type { ComponentProps } from 'react';

import OrdersPage from '@/views/office/orders/index';

/** Shop orders in the admin panel: the cabinet list (`isAdmin`) in the admin shell. */
export default function AdminOrdersPage(
  props: ComponentProps<typeof OrdersPage>,
) {
  return <OrdersPage {...props} />;
}
