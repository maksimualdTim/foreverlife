'use client';

import { useMemo, useState } from 'react';

import { Modal } from '@heroui/react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { useFormatters } from '@/lib/format';
import { useApiForm } from '@/lib/forms/use-api-form';

import { useRecipientSearch } from '../hooks/use-recipient-search';
import { sanitizeTransferAmount, transferAmountError } from '../money';
import type { TransferRecipient } from '../types';
import {
  amountInputClass,
  walletDialogClass,
  WalletModalHeader,
} from './modal-parts';
import { RecipientSearch, SelectedRecipient } from './recipient-fields';
import { ConfirmationStep } from './transfer-confirmation';

type Props = {
  isOpen: boolean;

  onOpenChange: (open: boolean) => void;

  balance: string;
};

type Step = 'form' | 'confirm';

type TransferFormData = {
  recipient_id: number | null;

  amount: string;

  request_id: string;
};

export function TransferModal({ isOpen, onOpenChange, balance }: Props) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const [step, setStep] = useState<Step>('form');

  const [query, setQuery] = useState('');

  const [selectedRecipient, setSelectedRecipient] =
    useState<TransferRecipient | null>(null);

  const { results, searching, failed } = useRecipientSearch(
    query,
    isOpen && selectedRecipient === null,
  );

  const router = useRouter();
  const form = useApiForm<TransferFormData>({
    recipient_id: null,
    amount: '',
    request_id: '',
  });

  const clientAmountError = useMemo(
    () => transferAmountError(form.data.amount, balance),
    [form.data.amount, balance],
  );

  const amountError =
    form.errors.amount ?? (clientAmountError ? t(clientAmountError) : null);

  const canContinue =
    selectedRecipient !== null &&
    form.data.amount !== '' &&
    clientAmountError === null;

  const selectRecipient = (recipient: TransferRecipient) => {
    setSelectedRecipient(recipient);

    form.setData('recipient_id', recipient.id);

    form.clearErrors('recipient_id');
  };

  const resetRecipient = () => {
    setSelectedRecipient(null);

    setQuery('');

    form.setData('recipient_id', null);

    form.setData('request_id', '');

    form.clearErrors('recipient_id');
  };

  const handleAmountChange = (raw: string) => {
    const value = sanitizeTransferAmount(raw);

    form.setData('amount', value);

    /*
     * При изменении суммы это уже
     * новая попытка операции.
     */
    form.setData('request_id', '');

    form.clearErrors('amount');
  };

  const openConfirmation = () => {
    if (!canContinue || !selectedRecipient) {
      return;
    }

    form.setData('request_id', form.data.request_id || crypto.randomUUID());

    setStep('confirm');
  };

  const submitTransfer = () => {
    if (form.processing || !form.data.request_id) {
      return;
    }

    void form.post('balance/transfers', {
      onSuccess: () => {
        reset();

        onOpenChange(false);

        // New balance, summary and ledger entries.
        router.refresh();
      },

      onError: () => {
        /*
         * Если сервер сказал:
         * insufficient balance,
         * recipient unavailable,
         * etc.,
         * возвращаем пользователя
         * к форме.
         */
        setStep('form');
      },
    });
  };

  const reset = () => {
    setStep('form');

    setQuery('');

    setSelectedRecipient(null);

    form.reset();

    form.clearErrors();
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
          {step === 'form' ? (
            <>
              <WalletModalHeader
                title={t('ui.sendFunds')}
                description={t('ui.transferDescription')}
                onClose={() => handleOpenChange(false)}
                closeDisabled={form.processing}
              />

              <Modal.Body>
                <div className="space-y-5 pb-1">
                  {!selectedRecipient ? (
                    <RecipientSearch
                      query={query}
                      setQuery={setQuery}
                      results={results}
                      searching={searching}
                      selectRecipient={selectRecipient}
                    />
                  ) : (
                    <SelectedRecipient
                      recipient={selectedRecipient}
                      onChange={resetRecipient}
                    />
                  )}

                  {failed && (
                    <p role="alert" className="text-sm text-red-700">
                      {t('ui.connectionError')}
                    </p>
                  )}

                  {selectedRecipient && (
                    <div>
                      <label
                        htmlFor="transfer-amount"
                        className="text-[15px] font-bold text-ink"
                      >
                        {t('ui.transferAmount')}
                      </label>

                      <div className="relative mt-2">
                        <input
                          id="transfer-amount"
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          placeholder="0.00"
                          value={form.data.amount}
                          onChange={(event) =>
                            handleAmountChange(event.target.value)
                          }
                          aria-invalid={amountError !== null}
                          aria-describedby={
                            amountError ? 'transfer-amount-error' : undefined
                          }
                          className={amountInputClass(amountError !== null)}
                        />

                        <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[15px] font-medium text-muted">
                          {t('shell.units.conventional')}
                        </span>
                      </div>

                      {amountError && (
                        <p
                          id="transfer-amount-error"
                          role="alert"
                          className="mt-2 text-sm text-red-700"
                        >
                          {amountError}
                        </p>
                      )}

                      <p className="mt-3 flex items-center justify-between gap-3 rounded-control bg-lavender-soft px-4 py-3">
                        <span className="text-sm text-muted">
                          {t('ui.available')}
                        </span>

                        <span className="text-[15px] font-bold text-ink tabular-nums">
                          {units(balance)}
                        </span>
                      </p>
                    </div>
                  )}

                  {form.errors.recipient_id && (
                    <p role="alert" className="text-sm text-red-700">
                      {form.errors.recipient_id}
                    </p>
                  )}
                </div>
              </Modal.Body>

              <Modal.Footer className="grid grid-cols-2 gap-3">
                <Button
                  variant="secondary"
                  onClick={() => handleOpenChange(false)}
                  disabled={form.processing}
                >
                  {t('ui.cancel')}
                </Button>

                <Button
                  variant="primary"
                  onClick={openConfirmation}
                  disabled={!canContinue}
                >
                  {t('ui.continue')}
                  <ArrowRight
                    aria-hidden="true"
                    size={18}
                    strokeWidth={2}
                    className="shrink-0"
                  />
                </Button>
              </Modal.Footer>
            </>
          ) : (
            <ConfirmationStep
              recipient={selectedRecipient!}
              amount={form.data.amount}
              processing={form.processing}
              onBack={() => setStep('form')}
              onConfirm={submitTransfer}
            />
          )}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
