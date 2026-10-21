import 'server-only';

import type { Order, Page } from '@/features/commerce/types';
import { serverRead } from '@/lib/api/server';

/**
 * The signed-in account while the office is open: Laravel answers 401 (sign
 * in) or 503 during bonus settlement (maintenance page) otherwise.
 */
export function requireOffice() {
  return serverRead<{ user: { publicId: string | null } }>('/auth/me');
}

type ResourcePage<T> = {
  data: T[];
  meta: {
    links: Array<{ url: string | null; label: string; active: boolean }>;
  };
};

/** Laravel resource pagination links as website URLs (`?page=` only). */
export function websitePage<T>(page: ResourcePage<T>, path: string): Page<T> {
  return {
    data: page.data,
    links: page.meta.links.map((link) => {
      const number =
        link.url === null ? null : new URL(link.url).searchParams.get('page');

      return {
        ...link,
        url: number === null ? null : `${path}?page=${number}`,
      };
    }),
  };
}

type OrderItemResource = NonNullable<Order['items']>[number] & {
  activation: Record<string, unknown>;
};

/** An order resource with its items' activation details where the order views read them. */
export function orderView(order: Order): Order {
  return {
    ...order,
    items: (order.items as OrderItemResource[] | undefined)?.map((item) => ({
      ...item,
      snapshot: item.activation,
    })),
  } as Order;
}
