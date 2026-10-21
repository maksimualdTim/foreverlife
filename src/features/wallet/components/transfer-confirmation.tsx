import { Modal } from '@heroui/react';
import { ArrowLeft, CheckCircle2, LoaderCircle, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { useFormatters } from '@/lib/format';

import type { TransferRecipient } from '../types';
import { WalletModalHeader } from './modal-parts';
import { MarketBadge, RecipientAvatar } from './recipient-display';

const MARKET_LABELS: Record<string, string> = {
  UZ: 'ui.uzbekistan',
  KZ: 'ui.kazakhstan',
};

export function ConfirmationStep({
  recipient,
  amount,
  processing,
  onBack,
  onConfirm,
}: {
  recipient: TransferRecipient;

  amount: string;

  processing: boolean;

  onBack: () => void;

  onConfirm: () => void;
}) {
  const { t } = useTranslation();
  const { units } = useFormatters();

  return (
    <>
      <WalletModalHeader
        title={t('ui.confirmTransfer')}
        description={t('ui.confirmDescription')}
      />

      <Modal.Body>
        <div className="space-y-4">
          <div className="rounded-card bg-lavender p-5">
            <div className="flex items-center gap-3">
              <RecipientAvatar tone="white" />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold break-words text-ink">
                    {recipient.lastName} {recipient.firstName}
                  </p>

                  <MarketBadge market={recipient.market} />
                </div>

                <p className="mt-0.5 text-sm text-ink/70">
                  ID {recipient.publicId}
                </p>
              </div>
            </div>

            <div className="my-5 h-px bg-line-strong" />

            <div className="flex items-end justify-between gap-4">
              <p className="text-[15px] text-ink/70">
                {t('ui.transferAmount')}
              </p>

              <p className="text-right text-3xl leading-none font-extrabold text-primary-deep tabular-nums">
                {units(amount)}
              </p>
            </div>
          </div>

          {recipient.isOtherMarket && (
            <p className="rounded-control bg-gold-soft p-4 text-sm leading-6 text-[#7a4f08]">
              {t('ui.otherBranchRecipient')}{' '}
              <strong>
                {t(MARKET_LABELS[recipient.market] ?? recipient.market)}
              </strong>
              .
            </p>
          )}

          <div className="flex gap-3 rounded-control bg-lavender-soft p-4">
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-primary"
            />

            <p className="text-sm leading-6 text-ink">
              {t('office.wallet.confirm', { amount: units(amount) })}
            </p>
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onBack} disabled={processing}>
          <ArrowLeft
            aria-hidden="true"
            size={18}
            strokeWidth={2}
            className="shrink-0"
          />
          {t('ui.back')}
        </Button>

        <Button
          variant="primary"
          onClick={onConfirm}
          disabled={processing}
          aria-busy={processing}
        >
          {processing ? (
            <LoaderCircle
              aria-hidden="true"
              size={18}
              className="shrink-0 animate-spin"
            />
          ) : (
            <Send
              aria-hidden="true"
              size={18}
              strokeWidth={1.75}
              className="shrink-0"
            />
          )}
          {processing ? t('ui.sending') : t('ui.confirmAndSend')}
        </Button>
      </Modal.Footer>
    </>
  );
}
