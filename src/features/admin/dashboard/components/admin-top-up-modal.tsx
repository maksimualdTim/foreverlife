'use client';

import { useEffect, useState } from 'react';

import { InputOTP, Modal, REGEXP_ONLY_DIGITS } from '@heroui/react';
import { ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { Button, buttonClass } from '@/components/ui/button';
import {
  amountInputClass,
  walletDialogClass,
  WalletModalHeader,
} from '@/features/wallet/components/modal-parts';
import {
  moneyToMinorUnits,
  sanitizeTransferAmount,
} from '@/features/wallet/money';
import { useFormatters } from '@/lib/format';
import { useApiForm } from '@/lib/forms/use-api-form';

/** POST /admin/balance/top-ups: the code sent to Telegram fits this amount only. */
type RequestedTopUp = { id: string; amount: string; expires_at: string };

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Free top-up of the administrator's balance: amount, then a Telegram code. */
export function AdminTopUpModal({ isOpen, onOpenChange }: Props) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const router = useRouter();
  const amountForm = useApiForm({ amount: '' });
  const codeForm = useApiForm({ code: '' });
  const [topUp, setTopUp] = useState<RequestedTopUp | null>(null);
  const [botUrl, setBotUrl] = useState<string | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (topUp === null) {
      return;
    }

    const timer = window.setInterval(() => setNow(Date.now()), 1000);

    return () => window.clearInterval(timer);
  }, [topUp]);

  const seconds = topUp
    ? Math.max(0, Math.ceil((Date.parse(topUp.expires_at) - now) / 1000))
    : 0;
  const expired = topUp !== null && seconds === 0;
  const busy = amountForm.processing || codeForm.processing;
  const amount = amountForm.data.amount;
  const amountValid =
    /^(?:0|[1-9]\d{0,8})(?:\.\d{1,2})?$/.test(amount) &&
    moneyToMinorUnits(amount) > 0n;
  const amountError = Object.values(amountForm.errors)[0];
  const codeError = Object.values(codeForm.errors)[0] ?? amountError;

  const handleOpenChange = (open: boolean) => {
    if (!open && busy) {
      return;
    }

    if (!open) {
      amountForm.reset();
      amountForm.clearErrors();
      codeForm.reset();
      codeForm.clearErrors();
      setTopUp(null);
      setBotUrl(null);
    }

    onOpenChange(open);
  };

  const requestCode = () => {
    setBotUrl(null);
    codeForm.reset();
    codeForm.clearErrors();

    void amountForm.post<RequestedTopUp>('admin/balance/top-ups', {
      onSuccess: (result) => {
        setNow(Date.now());
        setTopUp(result);
      },
      onError: (_, error) => {
        const url = (error.body as { bot_url?: unknown } | null)?.bot_url;
        setBotUrl(typeof url === 'string' ? url : null);
      },
    });
  };

  const confirm = () => {
    if (topUp === null) {
      return;
    }

    void codeForm.post(`admin/balance/top-ups/${topUp.id}/confirm`, {
      onSuccess: () => {
        amountForm.reset();
        codeForm.reset();
        setTopUp(null);
        onOpenChange(false);
        router.refresh();
      },
      // The slots are cleared so that the code can be typed again.
      onError: () => codeForm.reset(),
    });
  };

  return (
    <Modal.Backdrop
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      variant="blur"
      isDismissable={!busy}
      isKeyboardDismissDisabled={busy}
    >
      <Modal.Container size="md" placement="center" scroll="inside">
        <Modal.Dialog className={walletDialogClass}>
          <WalletModalHeader
            title={t('ui.topUpTitle')}
            description={
              topUp
                ? t('admin.dashboard.topUp.codeDescription', {
                    amount: units(topUp.amount),
                  })
                : t('admin.dashboard.topUp.description')
            }
            onClose={() => handleOpenChange(false)}
            closeDisabled={busy}
          />

          <Modal.Body>
            {topUp === null ? (
              <form
                className="space-y-5 pb-1"
                onSubmit={(event) => {
                  event.preventDefault();
                  requestCode();
                }}
              >
                <div>
                  <label
                    htmlFor="admin-top-up-amount"
                    className="text-[15px] font-bold text-ink"
                  >
                    {t('ui.topUpAmount')}
                  </label>
                  <div className="relative mt-2">
                    <input
                      id="admin-top-up-amount"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      maxLength={12}
                      placeholder="0.00"
                      value={amount}
                      onChange={(event) => {
                        amountForm.setData(
                          'amount',
                          sanitizeTransferAmount(event.target.value),
                        );
                        amountForm.clearErrors();
                      }}
                      aria-invalid={Boolean(amountError)}
                      aria-describedby={
                        amountError ? 'admin-top-up-error' : undefined
                      }
                      className={amountInputClass(Boolean(amountError))}
                    />
                    <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[15px] font-medium text-muted">
                      {t('shell.units.conventional')}
                    </span>
                  </div>
                  {amountError && (
                    <p
                      id="admin-top-up-error"
                      role="alert"
                      className="mt-2 text-sm text-red-700"
                    >
                      {amountError}
                    </p>
                  )}
                </div>

                {botUrl && (
                  <a
                    href={botUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass({
                      variant: 'secondary',
                      size: 'lg',
                      block: true,
                    })}
                  >
                    {t('auth.otp.openTelegram')}
                    <ExternalLink aria-hidden="true" size={18} />
                  </a>
                )}

                <Button
                  type="submit"
                  size="lg"
                  block
                  disabled={!amountValid || busy}
                  aria-busy={busy}
                >
                  {t('admin.dashboard.topUp.getCode')}
                </Button>
              </form>
            ) : (
              <form
                className="space-y-5 pb-1"
                onSubmit={(event) => {
                  event.preventDefault();
                  confirm();
                }}
              >
                <div>
                  <label
                    htmlFor="admin-top-up-code"
                    className="mb-2 block text-[15px] font-bold text-ink"
                  >
                    {t('auth.otp.label')}
                  </label>
                  <InputOTP
                    id="admin-top-up-code"
                    name="code"
                    aria-describedby="admin-top-up-status"
                    value={codeForm.data.code}
                    onChange={(code) => {
                      codeForm.setData('code', code);
                      codeForm.clearErrors();
                    }}
                    maxLength={6}
                    pattern={REGEXP_ONLY_DIGITS}
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    isInvalid={Boolean(codeError)}
                    isDisabled={busy || expired}
                  >
                    <InputOTP.Group>
                      {[0, 1, 2, 3, 4, 5].map((index) => (
                        <InputOTP.Slot
                          key={index}
                          index={index}
                          className="h-14 rounded-control bg-white text-xl"
                        />
                      ))}
                    </InputOTP.Group>
                  </InputOTP>
                  <p
                    id="admin-top-up-status"
                    className="mt-2 text-[15px] text-muted"
                  >
                    {expired
                      ? t('auth.otp.expired')
                      : t('auth.otp.remaining', {
                          time: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
                        })}
                  </p>
                  {codeError && (
                    <p role="alert" className="mt-2 text-sm text-red-700">
                      {codeError}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  size="lg"
                  block
                  disabled={busy || expired || codeForm.data.code.length !== 6}
                  aria-busy={codeForm.processing}
                >
                  {t('ui.topUp')}
                </Button>
                <div className="grid gap-3 min-[400px]:grid-cols-2">
                  <Button
                    variant="secondary"
                    disabled={busy}
                    onClick={() => {
                      codeForm.reset();
                      codeForm.clearErrors();
                      amountForm.clearErrors();
                      setTopUp(null);
                    }}
                  >
                    {t('admin.dashboard.topUp.changeAmount')}
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={busy}
                    onClick={requestCode}
                  >
                    {t('admin.dashboard.topUp.resend')}
                  </Button>
                </div>
              </form>
            )}
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
