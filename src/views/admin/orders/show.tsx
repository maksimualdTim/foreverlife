'use client';

import type { ComponentProps } from 'react';

import OrderPage from '@/views/office/orders/show';

/** A shop order in the admin panel: the cabinet details (`isAdmin`) in the admin shell. */
export default function AdminOrderPage(
  props: ComponentProps<typeof OrderPage>,
) {
  return <OrderPage {...props} />;
}
