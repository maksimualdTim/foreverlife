'use client';

import { CircleCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatList, StatRow } from '@/components/ui/stat-list';
import { PageTitle } from '@/components/ui/typography';
import type { ShopPageProps } from '@/features/shop/types';
import { useMonths, useShopUrls } from '@/features/shop/use-shop';
import { useFormatters } from '@/lib/format';

type Props = ShopPageProps & {
  order: {
    publicId: string;
    status: string;
    wallet: 'regular_balance' | 'gift_balance';
    total: string;
    localTotal: string;
    currency: string;
    points: string;
    deliveryMethod: 'office_pickup' | 'delivery';
    delivery: string[];
    url: string;
    items: Array<{
      id: number;
      type: 'product_purchase' | 'package_purchase' | 'package_upgrade';
      name: string;
      image: string | null;
      quantity: number;
      unitPrice: string;
      unitsTotal: string;
      points: string;
      program: { label: string; months: number } | null;
      contents: Array<{ name: string; quantity: number; image: string | null }>;
    }>;
  };
};

/** Order placed: what was bought, what was debited and how it is received. */
export default function Confirmation({ order }: Props) {
  const { t } = useTranslation();
  const { units, local, points } = useFormatters();
  const months = useMonths();
  const urls = useShopUrls();

  return (
    <>
      <div className="mx-auto max-w-3xl">
        <CircleCheck
          aria-hidden="true"
          size={56}
          strokeWidth={1.5}
          className="mb-3 text-primary"
        />
        <PageTitle
          subtitle={t('store.confirmation.order', { id: order.publicId })}
        >
          {t('store.confirmation.title')}
        </PageTitle>
        <p className="-mt-2 mb-6 text-[15px] text-muted sm:text-base">
          {t('store.confirmation.hint')}
        </p>

        <Card padding="none" className="mb-4">
          <ul className="divide-y divide-line">
            {order.items.map((item) => (
              <li key={item.id} className="flex gap-4 p-4">
                <span className="size-16 shrink-0 overflow-hidden rounded-xl bg-lavender-soft">
                  {item.image && (
                    <img
                      src={item.image}
                      alt=""
                      width={64}
                      height={64}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-muted">
                    {t(`store.types.${item.type}`)}
                  </p>
                  <p className="font-extrabold text-ink">{item.name}</p>
                  <p className="text-[15px] text-muted">
                    {item.program
                      ? `${item.program.label} · ${months(item.program.months)}`
                      : `${item.quantity} × ${local(item.unitPrice)}`}
                  </p>
                  {item.contents.length > 0 && (
                    <p className="mt-1 text-sm text-muted">
                      {item.contents
                        .map(
                          (content) => `${content.name} × ${content.quantity}`,
                        )
                        .join(', ')}
                    </p>
                  )}
                </div>
                <p className="shrink-0 text-right font-bold text-ink tabular-nums">
                  {units(item.unitsTotal)}
                </p>
              </li>
            ))}
          </ul>
        </Card>

        <Card tone="lavender" padding="md" className="mb-6">
          <StatList>
            <StatRow
              label={t('store.confirmation.payment')}
              value={t(
                order.wallet === 'gift_balance'
                  ? 'store.checkout.gift'
                  : 'store.checkout.regular',
              )}
            />
            <StatRow
              label={t('store.confirmation.points')}
              value={points(order.points)}
            />
            <StatRow
              label={t('store.confirmation.paid')}
              value={units(order.total)}
              hint={local(order.localTotal)}
            />
            <StatRow
              label={t('store.confirmation.delivery')}
              value={t(
                order.deliveryMethod === 'delivery'
                  ? 'store.checkout.courier'
                  : 'store.checkout.pickup',
              )}
              hint={order.delivery.join(', ')}
            />
          </StatList>
        </Card>

        <div className="flex flex-wrap gap-3">
          <ButtonLink href={order.url}>
            {t('store.confirmation.openOrder')}
          </ButtonLink>
          <ButtonLink href={urls.catalog} variant="secondary">
            {t('store.confirmation.continue')}
          </ButtonLink>
        </div>
      </div>
    </>
  );
}
