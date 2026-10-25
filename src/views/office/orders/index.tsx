'use client';

import Link from '@/components/link';
import { ChevronRight, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { buttonClass } from '@/components/ui/button';

import { EmptyState } from '@/components/ui/empty-state';
import { PageTitle } from '@/components/ui/typography';
import { date, Pager } from '@/features/commerce/components';
import type { Order, Page } from '@/features/commerce/types';
import { Panel } from '@/features/office/components/panel';
import { useSession } from '@/lib/session/context';
import { ShellLink } from '@/layouts/app-shell/shell-link';
import { useFormatters } from '@/lib/format';

/** Order history of a partner. */
export default function Orders({ orders }: { orders: Page<Order> }) {
  const { t } = useTranslation();
  const { locale } = useSession();
  const { units, points } = useFormatters();
  const path = '/office/orders';

  return (
    <>
      <PageTitle>{t('commerce.orders')}</PageTitle>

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
            description={t('cabinet.orders.emptyDescription')}
            action={
              <ShellLink
                href={`/${locale}/catalog`}
                className={buttonClass({ className: 'mt-2' })}
              >
                {t('cabinet.orders.toShop')}
              </ShellLink>
            }
          />
        </Panel>
      )}

      <Pager links={orders.links} />
    </>
  );
}
