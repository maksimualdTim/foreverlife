'use client';

import { useEffect, useState } from 'react';

import { InputOTP, REGEXP_ONLY_DIGITS } from '@heroui/react';
import { ExternalLink, LoaderCircle, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button, buttonClass } from '@/components/ui/button';

import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import { useApiForm } from '@/lib/forms/use-api-form';

import type { TelegramVerification } from '../types';

import { AuthHeading } from './auth-heading';
import { describedBy, FieldLabel, FormAlert } from './form-field';

/** A workflow's state as GET/POST answer it; `verification` is this step. */
export type VerificationFlowState = {
  verification: TelegramVerification | null;
};

type Props<S extends VerificationFlowState> = {
  verification: TelegramVerification;
  /** API path of the workflow state, polled while Telegram is pending. */
  statePath: string;
  verifyPath: string;
  resendPath: string;
  backPath: string;
  backMethod?: 'post' | 'delete';
  backLabel: string;
  /** New workflow state from the API (polling, resend, back). */
  onState: (state: S) => void;
  /** The code was accepted. */
  onVerified: (result: unknown) => void;
};

/** Telegram contact confirmation followed by the 6-digit code. */
export default function TelegramVerificationStep<
  S extends VerificationFlowState,
>({
  verification,
  statePath,
  verifyPath,
  resendPath,
  backPath,
  backMethod = 'post',
  backLabel,
  onState,
  onVerified,
}: Props<S>) {
  const { t } = useTranslation();
  const form = useApiForm({ code: '' });

  /*
   * The clock starts after hydration: the server render has no "now" that
   * would match the browser, so timers are only shown once mounted.
   */
  const [now, setNow] = useState<number | null>(null);
  const [resending, setResending] = useState(false);
  const [goingBack, setGoingBack] = useState(false);

  const expiry = verification.otpExpiresAt
    ? Date.parse(verification.otpExpiresAt)
    : null;
  const seconds =
    expiry === null || now === null
      ? null
      : Math.max(0, Math.ceil((expiry - now) / 1000));
  const linkExpired = now !== null && Date.parse(verification.expiresAt) <= now;
  const expired = expiry !== null && seconds === 0;

  // While the contact is not confirmed in Telegram, ask for the state every 2 s.
  useEffect(() => {
    if (verification.contactConfirmed || linkExpired) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setInterval(() => {
      api
        .get<S>(statePath, undefined, { signal: controller.signal })
        .then(onState)
        .catch(() => undefined);
    }, 2000);

    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [verification.contactConfirmed, linkExpired, statePath, onState]);

  useEffect(() => {
    setNow(Date.now());

    const timer = window.setInterval(() => setNow(Date.now()), 1000);

    return () => window.clearInterval(timer);
  }, []);

  const error = Object.values(form.errors)[0];
  const busy = form.processing || resending || goingBack;

  const remaining =
    seconds === null
      ? null
      : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <div className="flex w-full flex-col gap-5">
      <AuthHeading
        className="mb-1"
        subtitle={t('auth.otp.subtitle', { phone: verification.phone })}
      >
        {t('auth.otp.title')}
      </AuthHeading>

      {!verification.contactConfirmed && !linkExpired && (
        <>
          <div className="rounded-card bg-lavender-soft p-5 sm:p-6">
            <ol className="flex flex-col gap-4">
              {[
                t('auth.otp.openStep'),
                t('auth.otp.contactStep'),
                t('auth.otp.codeStep'),
              ].map((step, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-[15px] font-extrabold text-primary"
                  >
                    {index + 1}
                  </span>
                  <span className="pt-1 text-[15px] leading-6 text-ink">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <a
            href={verification.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass({ size: 'lg', block: true })}
          >
            <Send aria-hidden="true" size={20} strokeWidth={1.75} />
            {t('auth.otp.openTelegram')}
            <ExternalLink aria-hidden="true" size={18} strokeWidth={1.75} />
            <span className="sr-only">{t('auth.register.offer.newTab')}</span>
          </a>

          <p
            role="status"
            className="flex items-center justify-center gap-2 text-center text-[15px] text-muted"
          >
            <LoaderCircle
              aria-hidden="true"
              size={18}
              className="animate-spin motion-reduce:animate-none"
            />
            {t('auth.otp.waiting')}
          </p>
        </>
      )}

      {verification.contactConfirmed && !linkExpired && (
        <>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void form.post(verifyPath, { onSuccess: onVerified });
            }}
            className="flex flex-col gap-4"
          >
            <FieldLabel htmlFor="telegram-otp" className="mb-0">
              {t('auth.otp.label')}
            </FieldLabel>
            <InputOTP
              id="telegram-otp"
              name="code"
              aria-describedby={describedBy('otp-status', error && 'otp-error')}
              value={form.data.code}
              onChange={(code) => {
                form.setData('code', code);
                form.clearErrors();
              }}
              maxLength={6}
              pattern={REGEXP_ONLY_DIGITS}
              autoComplete="one-time-code"
              inputMode="numeric"
              isInvalid={Boolean(error)}
              isDisabled={busy || expired || verification.locked}
            >
              <InputOTP.Group>
                {[0, 1, 2].map((index) => (
                  <InputOTP.Slot
                    key={index}
                    index={index}
                    className="h-14 rounded-control bg-white text-xl"
                  />
                ))}
              </InputOTP.Group>
              <InputOTP.Separator />
              <InputOTP.Group>
                {[3, 4, 5].map((index) => (
                  <InputOTP.Slot
                    key={index}
                    index={index}
                    className="h-14 rounded-control bg-white text-xl"
                  />
                ))}
              </InputOTP.Group>
            </InputOTP>

            <p id="otp-status" className="text-[15px] text-muted">
              {expired
                ? t('auth.otp.expired')
                : remaining !== null &&
                  t('auth.otp.remaining', { time: remaining })}
            </p>

            {verification.locked && (
              <FormAlert>{t('auth.otp.locked')}</FormAlert>
            )}

            <Button
              type="submit"
              size="lg"
              block
              disabled={
                busy ||
                expired ||
                verification.locked ||
                form.data.code.length !== 6
              }
            >
              {t('auth.otp.verify')}
            </Button>
          </form>

          <Button
            variant="secondary"
            size="lg"
            block
            disabled={!expired || busy}
            onClick={() => {
              form.clearErrors();
              setResending(true);
              api
                .post<S>(resendPath)
                .then(onState)
                .catch((failure: unknown) =>
                  form.setError(
                    'code',
                    isApiError(failure)
                      ? (Object.values(failure.errors)[0] ?? failure.message)
                      : String(failure),
                  ),
                )
                .finally(() => setResending(false));
            }}
          >
            {t('auth.otp.resend')}
          </Button>
        </>
      )}

      {linkExpired && <FormAlert>{t('auth.otp.linkExpired')}</FormAlert>}

      {error && (
        <p id="otp-error" role="alert" className="text-[15px] text-red-700">
          {error}
        </p>
      )}

      <Button
        variant="ghost"
        size="lg"
        block
        disabled={busy}
        onClick={() => {
          setGoingBack(true);
          (backMethod === 'delete'
            ? api.delete<S>(backPath)
            : api.post<S>(backPath)
          )
            .then(onState)
            .catch(() => undefined)
            .finally(() => setGoingBack(false));
        }}
      >
        {backLabel}
      </Button>
    </div>
  );
}
