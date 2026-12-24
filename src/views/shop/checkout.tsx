'use client';

import { type FormEvent, type ReactNode, useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';
import { CalendarDays, Gift, Store, Truck, Wallet } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/components/ui/cn';
import { RadioCard } from '@/components/ui/radio-card';
import { BackLink, PageTitle, SectionTitle } from '@/components/ui/typography';
import { PackageNotice } from '@/features/shop/components/package-notice';
import type { Quote, ShopPageProps } from '@/features/shop/types';
import { useMonths, useShopUrls } from '@/features/shop/use-shop';
import { api } from '@/lib/api/client';
import { useFormatters } from '@/lib/format';
import { useApiForm } from '@/lib/forms/use-api-form';
import { useSession } from '@/lib/session/context';

type Props = ShopPageProps & {
  quote: Quote;
  regions: Array<{ id: number; name: string }>;
  wallets: { regular_balance: string; gift_balance: string };
  idempotencyKey: string;
};

type District = { id: number; name: string };

const fieldClass =
  'mt-2 block min-h-13 w-full rounded-control border border-line bg-white px-4 py-3 text-[17px] text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 aria-invalid:border-red-600 disabled:bg-default-100 disabled:text-muted';

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-[15px] font-bold text-ink">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 text-sm text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}

/** «Оплата»: order summary, balance to pay from, pickup or delivery. */
export default function Checkout({
  quote,
  regions,
  wallets,
  idempotencyKey,
}: Props) {
  const { t } = useTranslation();
  const { local, units, points } = useFormatters();
  const months = useMonths();
  const urls = useShopUrls();
  const router = useRouter();
  const { fundsLocked } = useSession().impersonation;
  const form = useApiForm({
    idempotency_key: idempotencyKey,
    wallet: 'regular_balance',
    delivery_method: 'office_pickup',
    region_id: '',
    district_id: '',
    address: '',
    postal_code: '',
  });
  const [districts, setDistricts] = useState<District[]>([]);
  const [districtsState, setDistrictsState] = useState<
    'idle' | 'loading' | 'error'
  >('idle');
  const delivery = form.data.delivery_method === 'delivery';
  const errors = form.errors as Record<string, string | undefined>;

  useEffect(() => {
    if (!delivery || form.data.region_id === '') {
      setDistricts([]);

      return;
    }
    const controller = new AbortController();
    setDistrictsState('loading');
    api
      .get<{ districts: District[] }>(
        `${urls.locale}/checkout/regions/${form.data.region_id}/districts`,
        undefined,
        { signal: controller.signal },
      )
      .then((result) => {
        setDistricts(result.districts);
        setDistrictsState('idle');
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setDistrictsState('error');
        }
      });

    return () => controller.abort();
  }, [delivery, form.data.region_id, urls.checkout]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void form.post<{ confirmationUrl: string }>(`${urls.locale}/checkout`, {
      onSuccess: ({ confirmationUrl }) => {
        // The cart badge and wallet balances changed with the order.
        router.push(confirmationUrl);
        router.refresh();
      },
    });
  };

  const payButton = (className?: string) => (
    <>
      {/* Paid from the gift balance, a package activates nothing. */}
      {form.data.wallet === 'regular_balance' &&
        quote.lines.map((line) => (
          <PackageNotice key={line.id} notice={line.notice} className="mb-3" />
        ))}
      <Button
        type="submit"
        size="lg"
        block
        disabled={form.processing || !quote.available || fundsLocked}
        className={className}
      >
        {form.processing ? t('store.checkout.paying') : t('store.checkout.pay')}
      </Button>
      {fundsLocked && (
        <p className="mt-3 text-[15px] text-muted">
          {t('admin.impersonation.fundsLocked')}
        </p>
      )}
    </>
  );

  const describedBy = (id: string, hint = false) =>
    errors[id] ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <>
      <BackLink href={urls.cart}>{t('store.checkout.backToCart')}</BackLink>
      <PageTitle>{t('store.checkout.title')}</PageTitle>

      <form
        onSubmit={submit}
        noValidate
        className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-10"
      >
        <aside
          aria-labelledby="summary-title"
          className="lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1"
        >
          <Card padding="none" className="overflow-hidden">
            <h2 id="summary-title" className="sr-only">
              {t('store.checkout.summary')}
            </h2>
            <ul className="divide-y divide-line">
              {quote.lines.map((line) => (
                <li key={line.id} className="flex gap-4 p-3 sm:p-4">
                  <span className="aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-xl bg-lavender-soft sm:w-36">
                    {line.image && (
                      <img
                        src={line.image}
                        alt=""
                        width={144}
                        height={108}
                        decoding="async"
                        className="size-full object-cover"
                      />
                    )}
                  </span>
                  <div className="min-w-0 flex-1 py-1">
                    <p className="text-[17px] leading-snug font-extrabold text-ink">
                      {line.name}
                    </p>
                    {line.program ? (
                      <>
                        <p className="mt-1 text-[15px] text-primary-deep">
                          {line.program.label} · {points(line.program.points)}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                          <CalendarDays
                            aria-hidden="true"
                            size={18}
                            strokeWidth={1.75}
                            className="text-primary"
                          />
                          {months(line.program.months)}
                        </p>
                      </>
                    ) : (
                      <p className="mt-1 text-[15px] text-muted">
                        {line.quantity} ×{' '}
                        {line.unitPrice === null ? '—' : local(line.unitPrice)}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex items-start justify-between gap-4 border-t border-line bg-lavender-soft px-4 py-4 sm:px-5">
              <div>
                <p className="text-lg font-bold text-ink">
                  {t('store.checkout.toPay')}
                </p>
                <p className="text-sm text-muted">
                  {t('store.checkout.debit', { amount: units(quote.total) })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[1.5rem] leading-tight font-extrabold text-primary-deep tabular-nums">
                  {local(quote.localTotal)}
                </p>
                <p className="text-sm text-muted">{points(quote.points)}</p>
              </div>
            </div>
          </Card>
          <div className="mt-5 hidden lg:block">{payButton()}</div>
          {errors.items && (
            <p
              role="alert"
              className="mt-3 hidden text-[15px] text-red-700 lg:block"
            >
              {errors.items}
            </p>
          )}
        </aside>

        <div className="flex min-w-0 flex-col gap-8 lg:col-start-1 lg:row-start-1">
          <fieldset>
            <legend className="mb-4 w-full">
              <SectionTitle as="h2" className="mb-0">
                {t('store.checkout.paymentMethod')}
              </SectionTitle>
            </legend>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
              <RadioCard
                name="wallet"
                value="regular_balance"
                checked={form.data.wallet === 'regular_balance'}
                onChange={() => form.setData('wallet', 'regular_balance')}
                icon={<Wallet size={32} strokeWidth={1.75} />}
                title={t('store.checkout.regular')}
                description={t('store.checkout.balance', {
                  amount: units(wallets.regular_balance),
                })}
              />
              <RadioCard
                name="wallet"
                value="gift_balance"
                checked={form.data.wallet === 'gift_balance'}
                disabled={quote.hasUpgrade}
                onChange={() => form.setData('wallet', 'gift_balance')}
                icon={<Gift size={32} strokeWidth={1.75} />}
                title={t('store.checkout.gift')}
                description={t('store.checkout.balance', {
                  amount: units(wallets.gift_balance),
                })}
              />
            </div>
            <p className="mt-3 text-[15px] text-muted">
              {quote.hasUpgrade
                ? t('store.checkout.upgradeRegularOnly')
                : t('store.checkout.giftRule')}
            </p>
            {errors.wallet && (
              <p role="alert" className="mt-2 text-[15px] text-red-700">
                {errors.wallet}
              </p>
            )}
          </fieldset>

          <fieldset>
            <legend className="mb-4 w-full">
              <SectionTitle as="h2" className="mb-0">
                {t('store.checkout.delivery')}
              </SectionTitle>
            </legend>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
              <RadioCard
                name="delivery_method"
                value="office_pickup"
                checked={!delivery}
                onChange={() =>
                  form.setData('delivery_method', 'office_pickup')
                }
                icon={<Store size={30} strokeWidth={1.75} />}
                title={t('store.checkout.pickup')}
                description={t('store.checkout.pickupHint')}
              />
              <RadioCard
                name="delivery_method"
                value="delivery"
                checked={delivery}
                onChange={() => form.setData('delivery_method', 'delivery')}
                icon={<Truck size={30} strokeWidth={1.75} />}
                title={t('store.checkout.courier')}
                description={t('store.checkout.courierHint')}
              />
            </div>
            {errors.delivery_method && (
              <p role="alert" className="mt-2 text-[15px] text-red-700">
                {errors.delivery_method}
              </p>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field
                id="region_id"
                label={t('store.checkout.region')}
                error={errors.region_id}
              >
                <select
                  id="region_id"
                  required
                  value={form.data.region_id}
                  aria-invalid={errors.region_id ? true : undefined}
                  aria-describedby={describedBy('region_id')}
                  onChange={(event) =>
                    form.setData({
                      ...form.data,
                      region_id: event.target.value,
                      district_id: '',
                    })
                  }
                  className={fieldClass}
                >
                  <option value="">{t('store.checkout.chooseRegion')}</option>
                  {regions.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </Field>

              {delivery && (
                <Field
                  id="district_id"
                  label={t('store.checkout.district')}
                  error={
                    errors.district_id ??
                    (districtsState === 'error'
                      ? t('store.checkout.districtsError')
                      : undefined)
                  }
                  hint={
                    form.data.region_id === ''
                      ? t('store.checkout.chooseRegionFirst')
                      : undefined
                  }
                >
                  <select
                    id="district_id"
                    required
                    value={form.data.district_id}
                    disabled={
                      form.data.region_id === '' || districtsState === 'loading'
                    }
                    aria-busy={districtsState === 'loading'}
                    aria-invalid={errors.district_id ? true : undefined}
                    aria-describedby={describedBy(
                      'district_id',
                      form.data.region_id === '',
                    )}
                    onChange={(event) =>
                      form.setData('district_id', event.target.value)
                    }
                    className={fieldClass}
                  >
                    <option value="">
                      {districtsState === 'loading'
                        ? t('store.loading')
                        : t('store.checkout.chooseDistrict')}
                    </option>
                    {districts.map((district) => (
                      <option key={district.id} value={district.id}>
                        {district.name}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
            </div>

            {delivery && (
              <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
                <Field
                  id="address"
                  label={t('store.checkout.address')}
                  error={errors.address}
                  hint={t('store.checkout.addressHint')}
                >
                  <textarea
                    id="address"
                    required
                    rows={2}
                    maxLength={500}
                    autoComplete="street-address"
                    value={form.data.address}
                    aria-invalid={errors.address ? true : undefined}
                    aria-describedby={describedBy('address', true)}
                    onChange={(event) =>
                      form.setData('address', event.target.value)
                    }
                    className={cn(fieldClass, 'resize-y')}
                  />
                </Field>
                <Field
                  id="postal_code"
                  label={t('store.checkout.postalCode')}
                  error={errors.postal_code}
                >
                  <input
                    id="postal_code"
                    required
                    maxLength={24}
                    inputMode="numeric"
                    autoComplete="postal-code"
                    value={form.data.postal_code}
                    aria-invalid={errors.postal_code ? true : undefined}
                    aria-describedby={describedBy('postal_code')}
                    onChange={(event) =>
                      form.setData('postal_code', event.target.value)
                    }
                    className={fieldClass}
                  />
                </Field>
              </div>
            )}
          </fieldset>

          {errors.idempotency_key && (
            <p role="alert" className="text-[15px] text-red-700">
              {errors.idempotency_key}
            </p>
          )}

          <div className="lg:hidden">
            {payButton()}
            {errors.items && (
              <p role="alert" className="mt-3 text-[15px] text-red-700">
                {errors.items}
              </p>
            )}
          </div>
        </div>
      </form>
    </>
  );
}
