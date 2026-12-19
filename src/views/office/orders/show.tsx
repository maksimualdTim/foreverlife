'use client';

import { useState } from 'react';

import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

import { StatList, StatRow } from '@/components/ui/stat-list';
import { BackLink, PageTitle } from '@/components/ui/typography';
import { date, money } from '@/features/commerce/components';
import type { Order } from '@/features/commerce/types';
import { Panel } from '@/features/office/components/panel';
import { api } from '@/lib/api/client';
import { useFormatters } from '@/lib/format';
import { programName } from '@/lib/program-name';

export default function OrderDetails({
  order,
  isAdmin = false,
}: {
  order: Order;
  isAdmin?: boolean;
}) {
  const { t } = useTranslation();
  const { units, points } = useFormatters();
  const router = useRouter();
  const [delivering, setDelivering] = useState(false);
  const currency = (code: string) =>
    code === 'UZS' || code === 'KZT'
      ? t(`shell.currencies.${code}`)
      : code === 'USD'
        ? t('shell.units.conventional')
        : code;
  const listPath = isAdmin ? '/office/admin/orders' : '/office/orders';

  return (
    <>
      <BackLink href={listPath}>{t('commerce.orders')}</BackLink>

      <PageTitle
        subtitle={<span className="break-all">{order.public_id}</span>}
        actions={
          <Badge tone={order.status === 'delivered' ? 'success' : 'lavender'}>
            {t(`commerce.${order.status}`)}
          </Badge>
        }
      >
        {t('commerce.order')}
      </PageTitle>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
        <div className="grid gap-4 lg:gap-6">
          <Panel as="section" aria-labelledby="order-items-title">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2
                id="order-items-title"
                className="text-xl font-bold text-ink sm:text-2xl"
              >
                {t(`commerce.${order.type}`)}
              </h2>
              <p className="text-sm text-muted tabular-nums">
                {date(order.created_at)} (Tashkent)
              </p>
            </div>
            {isAdmin && (
              <p className="mt-2 text-[15px] text-ink">
                {order.user_snapshot.first_name} {order.user_snapshot.last_name}
                <span className="block text-sm text-muted">
                  {order.user_snapshot.phone}
                </span>
              </p>
            )}
            <ul className="mt-4 divide-y divide-line">
              {order.items?.map((item) => (
                <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start gap-4">
                    {item.image && (
                      <img
                        src={item.image}
                        alt=""
                        width={80}
                        height={80}
                        loading="lazy"
                        className="size-16 shrink-0 rounded-control border border-line bg-white object-contain sm:size-20"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-muted">
                        {t(`commerce.${item.type}`)}
                      </p>
                      <h3 className="mt-0.5 text-[17px] font-bold break-words text-ink">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-sm text-muted tabular-nums">
                        {item.quantity} × {money(item.original_price)}{' '}
                        {currency(order.currency)}
                      </p>
                      <p className="text-sm text-muted tabular-nums">
                        {t('cabinet.orders.perUnit', {
                          points: points(item.pv),
                        })}
                      </p>
                    </div>
                    <strong className="shrink-0 text-[17px] font-extrabold text-ink tabular-nums">
                      {units(item.line_total)}
                    </strong>
                  </div>
                  {item.type !== 'product_purchase' &&
                    item.snapshot.legacy === true && (
                      <p className="mt-4 rounded-control bg-lavender-soft p-4 text-[15px] text-ink">
                        {t('commerce.legacyOrder')}
                      </p>
                    )}
                  {item.type !== 'product_purchase' &&
                    item.snapshot.legacy !== true && (
                      <div className="mt-4 rounded-control bg-lavender-soft p-4 text-[15px] text-ink">
                        <p className="flex flex-wrap items-center gap-2 font-bold">
                          {t('commerce.program')}{' '}
                          {programName(String(item.snapshot.program))}
                          <Badge size="sm">
                            {points(String(item.snapshot.granted_pv ?? '0'))}
                          </Badge>
                        </p>
                        {item.snapshot.bonus_eligible === true ? (
                          <>
                            <p className="mt-2">
                              {t('commerce.duration')}:{' '}
                              {String(item.snapshot.activity_periods)}{' '}
                              {t('commerce.periods')}
                            </p>
                            <p className="mt-2">
                              {t('commerce.expiration')}:{' '}
                              {date(String(item.snapshot.expires_at))}
                            </p>
                          </>
                        ) : (
                          <p className="mt-2">{t('commerce.giftRule')}</p>
                        )}
                        {Boolean(item.snapshot.source) && (
                          <p className="mt-2">
                            {t('commerce.sourcePackage')}:{' '}
                            {String(
                              (item.snapshot.source as Record<string, unknown>)
                                .name,
                            )}{' '}
                            /{' '}
                            {String(
                              (item.snapshot.source as Record<string, unknown>)
                                .variant,
                            )}
                          </p>
                        )}
                        {Boolean(item.snapshot.original_start) && (
                          <p className="mt-2">
                            {t('commerce.originalStart')}:{' '}
                            {date(String(item.snapshot.original_start))}
                          </p>
                        )}
                        <ul className="mt-4 space-y-2">
                          {item.contents.map((content, index) => (
                            <li className="flex items-center gap-3" key={index}>
                              {content.image && (
                                <img
                                  src={content.image}
                                  alt=""
                                  width={40}
                                  height={40}
                                  loading="lazy"
                                  className="size-10 shrink-0 rounded-lg bg-white object-contain"
                                />
                              )}
                              <span>
                                {content.name} × {content.quantity}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </li>
              ))}
            </ul>
          </Panel>

          <Panel as="section" aria-labelledby="order-delivery-title">
            <h2
              id="order-delivery-title"
              className="text-xl font-bold text-ink sm:text-2xl"
            >
              {t(`commerce.${order.delivery_method}`)}
            </h2>
            <p className="mt-2 text-[15px] text-ink">
              {Object.values(order.delivery_snapshot)
                .filter(Boolean)
                .join(', ')}
            </p>
            {order.delivered_at && (
              <p className="mt-2 text-sm text-muted tabular-nums">
                {t('commerce.delivered')}: {date(order.delivered_at)}
              </p>
            )}
          </Panel>
        </div>

        <Card
          as="aside"
          tone="lavender"
          aria-labelledby="order-total-title"
          className="lg:sticky lg:top-6"
        >
          <h2 id="order-total-title" className="text-[15px] text-ink/70">
            {t('commerce.total')}
          </h2>
          <p className="mt-1 text-4xl leading-none font-extrabold tracking-tight text-primary-deep tabular-nums">
            {units(order.total)}
          </p>
          <StatList className="mt-5 border-t border-line-strong pt-4">
            <StatRow
              label={t('commerce.payment')}
              value={t(`commerce.${order.wallet}`)}
            />
            <StatRow
              label={t('commerce.qualifyingPv')}
              value={points(order.pv)}
            />
            <StatRow
              label={t('commerce.originalAmount')}
              value={`${money(order.original_total)} ${currency(order.currency)}`}
            />
            <StatRow
              label={t('commerce.rate')}
              value={`${order.exchange_rate} ${currency(order.currency)}`}
            />
            <StatRow label="Tashkent" value={date(order.converted_at)} />
          </StatList>
          {isAdmin && order.status === 'processing' && (
            <Button
              block
              className="mt-6"
              disabled={delivering}
              onClick={() => {
                setDelivering(true);
                api
                  .patch(`admin/orders/${order.public_id}`, {
                    status: 'delivered',
                  })
                  .then(() => router.refresh())
                  .finally(() => setDelivering(false));
              }}
            >
              {t('commerce.markDelivered')}
            </Button>
          )}
        </Card>
      </div>
    </>
  );
}
