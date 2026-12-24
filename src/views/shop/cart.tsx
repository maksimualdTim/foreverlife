'use client';

import { useState } from 'react';

import Link from '@/components/link';
import { useRouter } from 'next/navigation';
import { CalendarDays, ShoppingCart, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button, ButtonLink, buttonClass } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { StatList, StatRow } from '@/components/ui/stat-list';
import { BackLink, PageTitle } from '@/components/ui/typography';
import { PackageNotice } from '@/features/shop/components/package-notice';
import { QuantityStepper } from '@/features/shop/components/quantity-stepper';
import type { Quote, QuoteLine, ShopPageProps } from '@/features/shop/types';
import { useMonths, useShopUrls } from '@/features/shop/use-shop';
import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import { useFormatters } from '@/lib/format';

type Props = ShopPageProps & {
  quote: Quote;
  /** Set by the page that sent the shopper here (?notice=…). */
  notice?: 'intent-failed' | 'cart-unavailable' | null;
};

function Thumbnail({ src }: { src: string | null }) {
  return (
    <span className="size-20 shrink-0 overflow-hidden rounded-xl bg-lavender-soft sm:size-24">
      {src && (
        <img
          src={src}
          alt=""
          width={96}
          height={96}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      )}
    </span>
  );
}

function CartLine({
  line,
  busy,
  onQuantity,
}: {
  line: QuoteLine;
  busy: boolean;
  onQuantity: (quantity: number) => void;
}) {
  const { t } = useTranslation();
  const { local, points } = useFormatters();
  const months = useMonths();

  return (
    <Card padding="sm" as="article" className="flex gap-3 sm:gap-4 sm:p-5">
      <Thumbnail src={line.image} />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted">{t(`store.types.${line.type}`)}</p>
        <h2 className="text-[17px] leading-snug font-extrabold text-ink sm:text-lg">
          {line.url ? (
            <Link href={line.url} className="hover:text-primary">
              {line.name}
            </Link>
          ) : (
            line.name
          )}
        </h2>
        {line.available && line.program && (
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-muted">
            <span className="font-bold text-primary-deep">
              {line.program.label} · {points(line.program.points)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays aria-hidden="true" size={16} strokeWidth={1.75} />
              {months(line.program.months)}
            </span>
          </p>
        )}
        {line.available && !line.program && line.unitPrice !== null && (
          <p className="mt-1 text-[15px] text-muted">
            {t('store.cart.perUnit', { price: local(line.unitPrice) })}
            {line.points !== null && <> · {points(line.points)}</>}
          </p>
        )}
        {line.contents.length > 0 && (
          <p className="mt-1 text-sm text-muted">
            {t('store.cart.contents')}:{' '}
            {line.contents
              .map((content) => `${content.name} × ${content.quantity}`)
              .join(', ')}
          </p>
        )}
        <PackageNotice notice={line.notice} className="mt-3" />
        {!line.available && line.error && (
          <p role="alert" className="mt-2 text-[15px] font-medium text-red-700">
            {line.error}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {line.type === 'product_purchase' ? (
            <QuantityStepper
              value={line.quantity}
              onChange={onQuantity}
              disabled={busy}
            />
          ) : (
            <span className="text-[15px] text-muted">
              {t('store.product.quantity')}: {line.quantity}
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => onQuantity(0)}
            aria-label={t('store.cart.remove', { name: line.name })}
            icon={<Trash2 aria-hidden="true" size={18} />}
          >
            {t('store.cart.removeShort')}
          </Button>
        </div>
      </div>
      {line.available && line.lineTotal !== null && (
        <div className="hidden shrink-0 text-right sm:block">
          <p className="text-lg font-extrabold text-ink tabular-nums">
            {local(line.lineTotal)}
          </p>
          {line.linePoints !== null && (
            <p className="text-sm text-muted">{points(line.linePoints)}</p>
          )}
        </div>
      )}
    </Card>
  );
}

/** Cart: products, program sets and upgrades in one list, totals and checkout. */
export default function Cart({ quote, notice = null }: Props) {
  const { t } = useTranslation();
  const { local, units, points } = useFormatters();
  const urls = useShopUrls();
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({
    items:
      notice === 'intent-failed'
        ? t('commerce.actionUnavailable')
        : notice === 'cart-unavailable'
          ? t('commerce.cartUnavailable')
          : undefined,
  });

  const update = (line: QuoteLine, quantity: number) => {
    setBusy(line.id);
    setErrors({});
    api
      .patch(`${urls.locale}/cart/${line.id}`, { quantity })
      .then(() => router.refresh())
      .catch((error: unknown) =>
        setErrors(
          isApiError(error)
            ? { quantity: Object.values(error.errors)[0] ?? error.message }
            : {},
        ),
      )
      .finally(() => setBusy(null));
  };

  return (
    <>
      <BackLink href={urls.catalog}>{t('store.backToShop')}</BackLink>
      <PageTitle>{t('store.cart.title')}</PageTitle>

      {(errors.items || errors.quantity) && (
        <p
          role="alert"
          className="mb-4 rounded-control bg-red-50 px-4 py-3 text-[15px] text-red-800"
        >
          {errors.items ?? errors.quantity}
        </p>
      )}

      {quote.lines.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title={t('store.cart.empty')}
          description={t('store.cart.emptyHint')}
          action={
            <ButtonLink href={urls.catalog} className="mt-2">
              {t('store.cart.toShop')}
            </ButtonLink>
          }
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
          <ul className="flex flex-col gap-3">
            {quote.lines.map((line) => (
              <li key={line.id}>
                <CartLine
                  line={line}
                  busy={busy === line.id}
                  onQuantity={(quantity) => update(line, quantity)}
                />
              </li>
            ))}
          </ul>

          <aside
            aria-label={t('store.checkout.summary')}
            className="lg:sticky lg:top-24"
          >
            <Card tone="lavender" padding="md">
              <StatList>
                <StatRow label={t('store.cart.items')} value={quote.quantity} />
                <StatRow
                  label={t('store.cart.points')}
                  value={points(quote.points)}
                />
                <StatRow
                  label={t('store.cart.total')}
                  value={
                    <span className="text-xl text-primary-deep">
                      {local(quote.localTotal)}
                    </span>
                  }
                  hint={t('store.cart.debit', { amount: units(quote.total) })}
                />
              </StatList>
              {quote.available ? (
                <Link
                  href={urls.checkout}
                  className={buttonClass({
                    size: 'lg',
                    block: true,
                    className: 'mt-5',
                  })}
                >
                  {t('store.cart.checkout')}
                </Link>
              ) : (
                <p role="alert" className="mt-4 text-[15px] text-red-700">
                  {t('store.cart.unavailable')}
                </p>
              )}
            </Card>
          </aside>
        </div>
      )}
    </>
  );
}
