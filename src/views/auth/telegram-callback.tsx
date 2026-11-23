'use client';

import { useEffect, useRef, useState } from 'react';

import { useTranslation } from 'react-i18next';

import TelegramSignIn from '@/features/auth/components/telegram-sign-in';
import {
  nextQueryFor,
  takeLoginNext,
  type TelegramAuthError,
  type TelegramCallbackResult,
} from '@/features/auth/telegram-login';
import AuthLayout from '@/layouts/auth-layout';
import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import {
  continueAfterSignIn,
  type SignedInResult,
} from '@/lib/auth/after-sign-in';

/**
 * The redirect URI registered with Telegram. Laravel exchanges the code for
 * the verified phone number and answers with a signed-in account, a market
 * choice, or the registration a first sign-in needs.
 */
export default function TelegramCallbackPage({
  code,
  state,
  cancelled,
}: {
  code: string | null;
  state: string | null;
  /** Telegram returned an error (the person declined, for example). */
  cancelled: boolean;
}) {
  const { t } = useTranslation();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(
    cancelled || code === null || state === null
      ? t('auth.telegram.errors.cancelled')
      : null,
  );

  useEffect(() => {
    // The code can be exchanged once: never twice (React strict mode, re-renders).
    if (started.current || code === null || state === null || cancelled) {
      return;
    }
    started.current = true;

    // A reload must not resend the used code.
    window.history.replaceState(window.history.state, '', '/login/telegram');
    const next = takeLoginNext();

    api
      .post<SignedInResult | TelegramCallbackResult>(
        'auth/telegram-login/callback',
        { code, state },
        { handleSessionErrors: false },
      )
      .then((result) => {
        if (result.status === 'authenticated') {
          return continueAfterSignIn(result, next);
        }

        window.location.replace(
          `${result.status === 'branch_selection_required' ? '/login/branch' : '/register'}${nextQueryFor(next)}`,
        );
      })
      .catch((failure: unknown) => {
        if (!isApiError(failure) || failure.status === 0) {
          setError(t('auth.login.errors.network'));

          return;
        }

        const auth = failure.errors.auth as TelegramAuthError | undefined;
        const telegram = failure.errors.telegram;

        if (auth === 'ACCOUNT_BLOCKED') {
          setError(t('auth.login.errors.accountBlocked'));
        } else if (auth === 'ACCOUNT_NOT_ACTIVE') {
          setError(t('auth.login.errors.accountNotActive'));
        } else if (typeof telegram === 'string') {
          setError(telegram);
        } else {
          setError(t('auth.telegram.errors.failed'));
        }
      });
  }, [code, state, cancelled, t]);

  return (
    <AuthLayout>
      {error === null ? (
        <p role="status" className="text-center text-[17px] text-muted">
          {t('auth.telegram.signingIn')}
        </p>
      ) : (
        <TelegramSignIn error={error} />
      )}
    </AuthLayout>
  );
}
