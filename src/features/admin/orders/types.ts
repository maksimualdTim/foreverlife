import type { Order } from '@/features/commerce/types';

import type { Pagination } from '../users/types';

/** Select filters of GET /admin/orders (values validated by the API). */
export const ORDER_FILTER_OPTIONS = {
  status: ['processing', 'delivered'],
  type: [
    'product_purchase',
    'package_purchase',
    'package_upgrade',
    'mixed_purchase',
  ],
  wallet: ['regular_balance', 'gift_balance'],
} as const;

export type OrderFilterKey = keyof typeof ORDER_FILTER_OPTIONS;

export const ORDER_FILTER_KEYS = ['q', 'status', 'type', 'wallet'] as const;

/** Validated filters echoed back by the API (absent when not set). */
export type OrdersFilters = Partial<
  Record<(typeof ORDER_FILTER_KEYS)[number], string>
>;

/** Laravel paginator of orders. */
export type OrdersPage = Pagination<Order>;

export type OrdersResponse = {
  orders: OrdersPage;
  filters: OrdersFilters;
};
