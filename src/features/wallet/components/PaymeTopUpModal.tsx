'use client';

import { useEffect, useMemo, useState } from 'react';

import { Modal } from '@heroui/react';
import { LoaderCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/empty-state';
import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import { useApiForm } from '@/lib/forms/use-api-form';

import { formatMinorUnits, sanitizeTransferAmount } from '../money';
import {
  amountInputClass,
  walletDialogClass,
  WalletModalHeader,
} from './modal-parts';

type TopUpQuote = {
  currency: 'UZS' | 'KZT';
  currency_code: string;
  exchange_rate: string;
  fee_percent: string;
  payment_amount_minor: number;
};

type TopUpFormData = {
  amount: string;
};

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PaymeTopUpModal({ isOpen, onOpenChange }: Props) {
  const { t } = useTranslation();

  const [quote, setQuote] = useState<TopUpQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState('');

  const form = useApiForm<TopUpFormData>({ amount: '' });
  const amount = form.data.amount;

  const isAmountFormatValid = useMemo(
    () => /^\d+(?:\.\d{1,2})?$/.test(amount),
    [amount],
  );

  const isAmountPositive = useMemo(() => {
    if (!isAmountFormatValid) {
      return false;
    }

    const [whole, fraction = ''] = amount.split('.');

    try {
      return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0')) > 0n;
    } catch {
      return false;
    }
  }, [amount, isAmountFormatValid]);

  useEffect(() => {
    if (!isOpen || !isAmountFormatValid || !isAmountPositive) {
      setQuote(null);
      setQuoteLoading(false);
      setQuoteError('');

      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setQuoteLoading(true);
      setQuoteError('');

      try {
        const body = await api.get<TopUpQuote>(
          'balance/top-ups/quote',
          { amount },
          { signal: controller.signal },
        );

        setQuote(body);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setQuote(null);
        setQuoteError(
          isApiError(error) && error.errors.amount
            ? error.errors.amount
            : t('ui.connectionError'),
        );
      } finally {
        if (!controller.signal.aborted) {
          setQuoteLoading(false);
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [amount, isAmountFormatValid, isAmountPositive, isOpen, t]);

  const reset = () => {
    form.reset();
    form.clearErrors();
    setQuote(null);
    setQuoteError('');
  };

  const handleOpenChange = (open: boolean) => {
    if (!open && form.processing) {
      return;
    }

    if (!open) {
      reset();
    }

    onOpenChange(open);
  };

  const amountError =
    form.errors.amount ||
    quoteError ||
    (amount !== '' && !isAmountFormatValid
      ? t('ui.amountInvalid')
      : amount !== '' && !isAmountPositive
        ? t('ui.amountPositive')
        : '');

  const canSubmit =
    isAmountFormatValid &&
    isAmountPositive &&
    quote !== null &&
    !quoteLoading &&
    !quoteError &&
    !form.processing;

  const submit = () => {
    if (!canSubmit) {
      return;
    }

    void form.post<{ checkout_url: string }>('balance/top-ups', {
      // Payme hosts the payment page; its return URL leads back to the balance.
      onSuccess: ({ checkout_url }) => window.location.assign(checkout_url),
    });
  };

  return (
    <Modal.Backdrop
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      variant="blur"
      isDismissable={!form.processing}
      isKeyboardDismissDisabled={form.processing}
    >
      <Modal.Container size="md" placement="center" scroll="inside">
        <Modal.Dialog className={walletDialogClass}>
          <WalletModalHeader
            title={t('ui.topUpTitle')}
            description={t('ui.topUpDescription')}
            onClose={() => handleOpenChange(false)}
            closeDisabled={form.processing}
          />

          <Modal.Body>
            <div className="space-y-5 pb-1">
              <div>
                <label
                  htmlFor="payme-top-up-amount"
                  className="text-[15px] font-bold text-ink"
                >
                  {t('ui.topUpAmount')}
                </label>

                <div className="relative mt-2">
                  <input
                    id="payme-top-up-amount"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    maxLength={16}
                    placeholder="0.00"
                    value={amount}
                    onChange={(event) => {
                      form.setData(
                        'amount',
                        sanitizeTopUpAmount(event.target.value),
                      );
                      form.clearErrors('amount');
                    }}
                    aria-invalid={amountError !== ''}
                    aria-describedby={
                      amountError ? 'payme-top-up-error' : undefined
                    }
                    className={amountInputClass(amountError !== '')}
                  />
                  <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[15px] font-medium text-muted">
                    {t('shell.units.conventional')}
                  </span>
                </div>

                {amountError && (
                  <p
                    id="payme-top-up-error"
                    role="alert"
                    className="mt-2 text-sm text-red-700"
                  >
                    {amountError}
                  </p>
                )}
              </div>

              <div aria-live="polite" className="rounded-card bg-lavender p-5">
                <p className="text-[15px] text-ink/70">
                  {t('ui.topUpPaymentAmount')}
                </p>

                {quoteLoading ? (
                  <Skeleton className="mt-2 h-9 w-48 bg-white/70" />
                ) : quote ? (
                  <>
                    <p className="mt-1 text-3xl font-extrabold text-primary-deep tabular-nums">
                      {formatMinorUnits(BigInt(quote.payment_amount_minor))}{' '}
                      <span className="text-lg font-bold">
                        {t(`shell.currencies.${quote.currency}`)}
                      </span>
                    </p>
                    <p className="mt-2 text-sm text-ink/70">
                      {t('ui.topUpFeeIncluded', {
                        fee: quote.fee_percent,
                      })}
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-[15px] text-ink/70">
                    {isAmountFormatValid && isAmountPositive
                      ? t('ui.topUpLoadingQuote')
                      : t('ui.topUpEnterAmount')}
                  </p>
                )}
              </div>

              <Button
                variant="primary"
                size="lg"
                block
                disabled={!canSubmit}
                aria-busy={form.processing}
                onClick={submit}
              >
                {form.processing && (
                  <LoaderCircle
                    aria-hidden="true"
                    size={20}
                    className="shrink-0 animate-spin"
                  />
                )}
                {t('ui.topUpContinue')}
              </Button>
            </div>
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

function sanitizeTopUpAmount(raw: string): string {
  const sanitized = sanitizeTransferAmount(raw);

  if (!raw.includes('-')) {
    return sanitized;
  }

  return `-${sanitized.replace(/^-/, '')}`;
}
