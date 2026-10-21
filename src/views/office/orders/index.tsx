'use client';

import { useState } from 'react';

import Link from '@/components/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { Button, buttonClass } from '@/components/ui/button';

import { EmptyState } from '@/components/ui/empty-state';
import { PageTitle } from '@/components/ui/typography';
import { date, Pager } from '@/features/commerce/components';
import type { Order, Page } from '@/features/commerce/types';
import { Panel } from '@/features/office/components/panel';
import { useSession } from '@/lib/session/context';
import { ShellLink } from '@/layouts/app-shell/shell-link';
import { useFormatters } from '@/lib/format';

const FILTER_OPTIONS = {
  status: ['processing', 'delivered'],
  type: [
    'product_purchase',
    'package_purchase',
    'package_upgrade',
    'mixed_purchase',
  ],
  wallet: ['regular_balance', 'gift_balance'],
} as const;

const FILTER_LABELS = {
  status: 'office.status.title',
  type: 'commerce.order',
  wallet: 'commerce.payment',
} as const;

const selectClass =
  'mt-2 h-12 w-full rounded-control border border-line bg-surface px-4 text-base font-normal text-ink outline-none hover:border-line-strong focus:border-primary focus:ring-2 focus:ring-primary/15';

/** Order history of a partner; admins get the same list with filters. */
export default function Orders({
  orders,
  isAdmin = false,
  filters = {},
}: {
  orders: Page<Order>;
  isAdmin?: boolean;
  filters?: Record<string, string>;
}) {
  const { t } = useTranslation();
  const { locale } = useSession();
  const router = useRouter();
  const visit = (query: Record<string, string>) => {
    const params = new URLSearchParams(
      Object.entries(query).filter(([, value]) => value !== ''),
    );
    router.push(params.size === 0 ? path : `${path}?${params}`);
  };
  const { units, points } = useFormatters();
  const [search, setSearch] = useState(filters.q ?? '');
  const path = isAdmin ? '/office/admin/orders' : '/office/orders';

  return (
    <>
      <PageTitle>{t('commerce.orders')}</PageTitle>

      {isAdmin && (
        <Panel
          as="section"
          aria-label={t('cabinet.orders.filters')}
          className="mb-5"
        >
          <form
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto] lg:items-end"
            onSubmit={(event) => {
              event.preventDefault();
              visit({ ...filters, q: search });
            }}
          >
            <label className="block text-[15px] font-bold text-ink">
              {t('commerce.search')}
              <input
                type="search"
                className={selectClass}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            {(['status', 'type', 'wallet'] as const).map((field) => (
              <label
                key={field}
                className="block text-[15px] font-bold text-ink"
              >
                {t(FILTER_LABELS[field])}
                <select
                  className={selectClass}
                  value={filters[field] ?? ''}
                  onChange={(event) =>
                    visit({
                      ...filters,
                      [field]: event.target.value,
                    })
                  }
                >
                  <option value="">{t('cabinet.orders.all')}</option>
                  {FILTER_OPTIONS[field].map((option) => (
                    <option key={option} value={option}>
                      {t(`commerce.${option}`)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <Button type="submit">{t('commerce.search')}</Button>
          </form>
        </Panel>
      )}

      {orders.data.length ? (
        <ul className="grid gap-3 lg:grid-cols-2 lg:gap-4">
          {orders.data.map((order) => (
            <li key={order.public_id}>
              <Link
                href={`${path}/${order.public_id}`}
                className="group flex h-full flex-col gap-4 rounded-card border border-line bg-surface p-4 shadow-card transition-colors hover:border-line-strong sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-lg font-bold text-ink">
                      {t(`commerce.${order.type}`)}
                    </p>
                    <p className="mt-0.5 text-sm break-all text-muted">
                      {order.public_id}
                    </p>
                    <p className="mt-0.5 text-sm text-muted tabular-nums">
                      {date(order.created_at)}
                    </p>
                    {isAdmin && (
                      <p className="mt-2 text-[15px] text-ink">
                        {order.user_snapshot.first_name}{' '}
                        {order.user_snapshot.last_name}
                        <span className="block text-sm text-muted">
                          {order.user_snapshot.phone}
                        </span>
                      </p>
                    )}
                  </div>
                  <Badge
                    tone={order.status === 'delivered' ? 'success' : 'lavender'}
                    size="sm"
                  >
                    {t(`commerce.${order.status}`)}
                  </Badge>
                </div>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-t border-line pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone="muted" size="sm">
                      {t('commerce.items')}: {order.product_count}
                    </Badge>
                    <Badge tone="muted" size="sm">
                      {points(order.pv)}
                    </Badge>
                    <Badge tone="muted" size="sm">
                      {t(`commerce.${order.wallet}`)}
                    </Badge>
                  </div>
                  <p className="flex items-center gap-1 text-xl font-extrabold text-ink tabular-nums">
                    {units(order.total)}
                    <ChevronRight
                      aria-hidden="true"
                      size={20}
                      className="text-muted transition-colors group-hover:text-primary"
                    />
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Panel padding="none">
          <EmptyState
            icon={FileText}
            title={t('cabinet.orders.empty')}
            description={
              isAdmin ? undefined : t('cabinet.orders.emptyDescription')
            }
            action={
              isAdmin ? undefined : (
                <ShellLink
                  href={`/${locale}/catalog`}
                  className={buttonClass({ className: 'mt-2' })}
                >
                  {t('cabinet.orders.toShop')}
                </ShellLink>
              )
            }
          />
        </Panel>
      )}

      <Pager links={orders.links} />
    </>
  );
}
