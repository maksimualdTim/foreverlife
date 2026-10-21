'use client';

import { useRouter } from 'next/navigation';
import { Landmark } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useApiForm } from '@/lib/forms/use-api-form';

import { Button } from '@/components/ui/button';
import { IconTile } from '@/components/ui/icon-tile';
import { StatList, StatRow } from '@/components/ui/stat-list';
import {
  AdminPageHeader,
  Panel,
  PanelHeader,
} from '@/features/admin/components/panel';
import { FormAlert, TextField } from '@/features/auth/components/form-field';

type PaymentRates = {
  usd_uzs_rate: string;
  usd_kzt_rate: string;
};

type CentralBankRates = {
  usd_uzs: string;
  kzt_uzs: string;
  usd_kzt: string;
  date: string;
};

type Props = {
  settings: PaymentRates;
  referenceRates: CentralBankRates | null;
  referenceRatesUnavailable: boolean;
};

export default function PaymentSettingsPage({
  settings,
  referenceRates,
  referenceRatesUnavailable,
}: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const form = useApiForm<PaymentRates>(settings);

  const rateInput = (field: keyof PaymentRates, label: string) => (
    <TextField
      label={label}
      type="number"
      min="0.0001"
      max="1000000"
      step="0.0001"
      inputMode="decimal"
      required
      className="[&_input]:tabular-nums"
      value={form.data[field]}
      onChange={(event) => {
        form.setData(field, event.target.value);
        form.clearErrors(field);
      }}
      hint={t('admin.payments.hint')}
      error={form.errors[field]}
    />
  );

  return (
    <>
      <AdminPageHeader
        title={t('admin.payments.title')}
        description={t('admin.payments.subtitle')}
      />

      <div className="grid max-w-5xl items-start gap-5 lg:grid-cols-2">
        <Panel as="section" aria-labelledby="payment-rates-title">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void form.patch('admin/settings/payments', {
                onSuccess: () => router.refresh(),
              });
            }}
          >
            <PanelHeader
              id="payment-rates-title"
              title={t('admin.payments.local')}
            />

            <div className="flex flex-col gap-5">
              {rateInput('usd_uzs_rate', t('admin.payments.usdUzs'))}
              {rateInput('usd_kzt_rate', t('admin.payments.usdKzt'))}
            </div>

            {form.recentlySuccessful && (
              <FormAlert tone="success" className="mt-5">
                {t('admin.payments.saved')}
              </FormAlert>
            )}

            <Button
              type="submit"
              size="lg"
              className="mt-6 w-full sm:w-auto"
              disabled={form.processing}
            >
              {form.processing
                ? t('admin.common.saving')
                : t('admin.payments.save')}
            </Button>
          </form>
        </Panel>

        <Panel
          as="section"
          aria-labelledby="payment-reference-title"
          tone="lavender"
        >
          <div className="mb-4 flex items-center gap-3">
            <IconTile icon={Landmark} tone="white" size="sm" />
            <h2
              id="payment-reference-title"
              className="text-lg leading-snug font-bold text-ink"
            >
              {t('admin.payments.reference')}
            </h2>
          </div>

          {referenceRatesUnavailable || referenceRates === null ? (
            <p role="status" className="text-[15px] leading-6 text-ink/70">
              {t('admin.payments.unavailable')}
            </p>
          ) : (
            <>
              <StatList>
                <StatRow
                  label={t('admin.payments.usdUzs')}
                  value={`${referenceRates.usd_uzs} UZS`}
                />
                <StatRow
                  label={t('admin.payments.kztUzs')}
                  value={`${referenceRates.kzt_uzs} UZS`}
                />
                <StatRow
                  label={t('admin.payments.usdKzt')}
                  value={`${referenceRates.usd_kzt} KZT`}
                />
              </StatList>
              <p className="mt-5 text-sm text-ink/70">
                {t('admin.payments.updatedAt', { date: referenceRates.date })}
              </p>
              <p className="mt-1 text-sm text-ink/70">
                {t('admin.payments.formula')}
              </p>
            </>
          )}
        </Panel>
      </div>
    </>
  );
}
