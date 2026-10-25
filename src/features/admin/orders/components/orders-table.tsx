'use client';

import { useState, useTransition } from 'react';

import { Table } from '@heroui/react';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronRight, FileText, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import Link from '@/components/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { EmptyState } from '@/components/ui/empty-state';
import { SelectField } from '@/features/auth/components/form-field';
import type { Order } from '@/features/commerce/types';
import { useFormatters } from '@/lib/format';

import { Panel } from '../../components/panel';
import { formatAdminDateTime } from '../../format';
import UsersSearch from '../../users/components/users-search';
import { UsersPagination } from '../../users/components/users-pagination';
import {
  ORDER_FILTER_KEYS,
  ORDER_FILTER_OPTIONS,
  type OrderFilterKey,
  type OrdersFilters,
  type OrdersPage,
} from '../types';

const ORDERS_PATH = '/office/admin/orders';

const FILTER_LABELS = {
  status: ['admin.orders.status', 'admin.orders.allStatuses'],
  type: ['admin.orders.type', 'admin.orders.allTypes'],
  wallet: ['commerce.payment', 'admin.orders.allWallets'],
} as const;

function StatusBadge({ status }: { status: string }) {
  const { t } = useTranslation();

  return (
    <Badge tone={status === 'delivered' ? 'success' : 'lavender'} size="sm">
      {t(`commerce.${status}`)}
    </Badge>
  );
}

function Customer({ order }: { order: Order }) {
  return (
    <>
      <span className="block max-w-56 truncate font-bold text-ink">
        {order.user_snapshot.first_name} {order.user_snapshot.last_name}
      </span>
      <span className="block text-[13px] whitespace-nowrap text-muted tabular-nums">
        {order.user_snapshot.phone}
      </span>
    </>
  );
}

/** Shop orders: filters, HeroUI table on desktop / cards on mobile, pages. */
export default function OrdersTable({
  orders,
  filters,
}: {
  orders: OrdersPage;
  filters: OrdersFilters;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const { units, points } = useFormatters();
  const [loading, startTransition] = useTransition();
  const [searchKey, setSearchKey] = useState(0);

  const visit = (params: URLSearchParams) => {
    const query = params.toString();

    startTransition(() =>
      router.replace(query === '' ? pathname : `${pathname}?${query}`, {
        scroll: false,
      }),
    );
  };

  const navigate = (changes: Partial<OrdersFilters>, page = 1) => {
    const next = { ...filters, ...changes };
    const params = new URLSearchParams();

    for (const key of ORDER_FILTER_KEYS) {
      const value = next[key];

      if (value) {
        params.set(key, value);
      }
    }

    if (page > 1) {
      params.set('page', String(page));
    }

    visit(params);
  };

  const hasFilters = ORDER_FILTER_KEYS.some((key) => Boolean(filters[key]));

  const resetFilters = () => {
    setSearchKey((key) => key + 1);
    visit(new URLSearchParams());
  };

  const openOrder = (publicId: string) =>
    router.push(`${ORDERS_PATH}/${publicId}`);

  return (
    <>
      <Panel as="section" padding="md" aria-label={t('admin.orders.filters')}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
          <UsersSearch
            key={searchKey}
            className="sm:col-span-2 xl:col-span-1"
            initialValue={filters.q ?? ''}
            placeholder={t('admin.orders.searchPlaceholder')}
            onSearch={(q) => navigate({ q: q ?? undefined })}
          />

          {(Object.keys(ORDER_FILTER_OPTIONS) as OrderFilterKey[]).map(
            (field) => (
              <SelectField
                key={field}
                label={t(FILTER_LABELS[field][0])}
                value={filters[field] ?? ''}
                onChange={(event) =>
                  navigate({ [field]: event.target.value || undefined })
                }
              >
                <option value="">{t(FILTER_LABELS[field][1])}</option>
                {ORDER_FILTER_OPTIONS[field].map((option) => (
                  <option key={option} value={option}>
                    {t(`commerce.${option}`)}
                  </option>
                ))}
              </SelectField>
            ),
          )}
        </div>

        {hasFilters && (
          <div className="mt-4 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              icon={
                <RotateCcw aria-hidden="true" size={17} strokeWidth={1.75} />
              }
            >
              {t('admin.users.resetFilters')}
            </Button>
          </div>
        )}
      </Panel>

      <section
        aria-label={t('admin.orders.list')}
        aria-busy={loading || undefined}
        className={cn(
          'mt-5 transition-opacity',
          loading && 'pointer-events-none opacity-60',
        )}
      >
        {orders.data.length === 0 ? (
          <Panel>
            <EmptyState
              icon={FileText}
              title={t('cabinet.orders.empty')}
              description={hasFilters ? t('admin.users.emptyHint') : undefined}
              action={
                hasFilters ? (
                  <Button variant="secondary" onClick={resetFilters}>
                    {t('admin.users.resetFilters')}
                  </Button>
                ) : undefined
              }
            />
          </Panel>
        ) : (
          <>
            <Table className="hidden md:block">
              <Table.ScrollContainer>
                <Table.Content
                  aria-label={t('admin.orders.list')}
                  className="min-w-[960px] text-sm"
                >
                  <Table.Header>
                    <Table.Column isRowHeader>
                      {t('admin.orders.columns.order')}
                    </Table.Column>
                    <Table.Column>
                      {t('admin.orders.columns.customer')}
                    </Table.Column>
                    <Table.Column>
                      {t('admin.orders.columns.type')}
                    </Table.Column>
                    <Table.Column>
                      {t('admin.orders.columns.payment')}
                    </Table.Column>
                    <Table.Column>
                      {t('admin.orders.columns.status')}
                    </Table.Column>
                    <Table.Column className="text-right">
                      {t('admin.orders.columns.items')}
                    </Table.Column>
                    <Table.Column className="text-right">
                      {t('admin.orders.columns.pv')}
                    </Table.Column>
                    <Table.Column className="text-right">
                      {t('admin.orders.columns.total')}
                    </Table.Column>
                  </Table.Header>
                  <Table.Body items={orders.data}>
                    {(order) => (
                      <Table.Row
                        id={order.public_id}
                        onAction={() => openOrder(order.public_id)}
                        className="cursor-pointer"
                      >
                        <Table.Cell>
                          <span className="block font-bold whitespace-nowrap text-ink">
                            {order.public_id}
                          </span>
                          <span className="block text-[13px] whitespace-nowrap text-muted tabular-nums">
                            {formatAdminDateTime(order.created_at)}
                          </span>
                        </Table.Cell>
                        <Table.Cell>
                          <Customer order={order} />
                        </Table.Cell>
                        <Table.Cell className="whitespace-nowrap">
                          {t(`commerce.${order.type}`)}
                        </Table.Cell>
                        <Table.Cell className="whitespace-nowrap text-muted">
                          {t(`commerce.${order.wallet}`)}
                        </Table.Cell>
                        <Table.Cell>
                          <StatusBadge status={order.status} />
                        </Table.Cell>
                        <Table.Cell className="text-right tabular-nums">
                          {order.product_count}
                        </Table.Cell>
                        <Table.Cell className="text-right whitespace-nowrap tabular-nums">
                          {points(order.pv)}
                        </Table.Cell>
                        <Table.Cell className="text-right font-bold whitespace-nowrap text-ink tabular-nums">
                          {units(order.total)}
                        </Table.Cell>
                      </Table.Row>
                    )}
                  </Table.Body>
                </Table.Content>
              </Table.ScrollContainer>
            </Table>

            <ul className="grid gap-3 md:hidden">
              {orders.data.map((order) => (
                <li key={order.public_id}>
                  <Link
                    href={`${ORDERS_PATH}/${order.public_id}`}
                    aria-label={t('admin.orders.open', {
                      id: order.public_id,
                    })}
                    className="group block rounded-card border border-line bg-white p-4 transition-colors hover:border-line-strong"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold break-all text-ink">
                          {order.public_id}
                        </p>
                        <p className="text-[13px] text-muted tabular-nums">
                          {formatAdminDateTime(order.created_at)}
                        </p>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="mt-2 text-sm">
                      <Customer order={order} />
                    </div>
                    <div className="mt-3 flex flex-wrap items-end justify-between gap-2 border-t border-line pt-3">
                      <span className="flex flex-wrap gap-1.5">
                        <Badge tone="muted" size="sm">
                          {t(`commerce.${order.type}`)}
                        </Badge>
                        <Badge tone="muted" size="sm">
                          {t(`commerce.${order.wallet}`)}
                        </Badge>
                        <Badge tone="muted" size="sm">
                          {t('commerce.items')}: {order.product_count}
                        </Badge>
                        <Badge tone="muted" size="sm">
                          {points(order.pv)}
                        </Badge>
                      </span>
                      <span className="flex items-center gap-1 text-lg font-extrabold text-ink tabular-nums">
                        {units(order.total)}
                        <ChevronRight
                          aria-hidden="true"
                          size={18}
                          className="text-muted transition-colors group-hover:text-primary"
                        />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        <UsersPagination users={orders} onPage={(page) => navigate({}, page)} />
      </section>
    </>
  );
}
