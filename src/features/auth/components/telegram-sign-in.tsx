'use client';

import { useState } from 'react';

import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';

import { startTelegramLogin } from '../telegram-login';

import { AuthHeading } from './auth-heading';
import { FormAlert } from './form-field';

function TelegramLogo() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-6 shrink-0"
      fill="currentColor"
    >
      <path d="M21.94 4.3a1.2 1.2 0 0 0-1.62-1.06L2.7 10.03c-1.2.47-1.19 1.15-.22 1.45l4.52 1.41 1.75 5.36c.21.59.11.83.73.83.48 0 .69-.22.96-.48l2.3-2.24 4.79 3.54c.88.49 1.52.24 1.74-.82l3.15-14.8-.48.02ZM8.36 12.6l9.8-6.18c.49-.3.94-.14.57.19l-8.4 7.58-.32 3.48-1.65-5.07Z" />
    </svg>
  );
}

/**
 * Sign-in with Telegram, the only way into the cabinet. Telegram confirms the
 * phone number; an account with that number signs in, otherwise the person
 * registers once.
 */
export default function TelegramSignIn({
  error = null,
}: {
  /** Shown when a previous attempt failed (from /login/telegram). */
  error?: string | null;
}) {
  const { t } = useTranslation();
  const [processing, setProcessing] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const start = () => {
    if (processing) {
      return;
    }

    setProcessing(true);
    setStartError(null);
    startTelegramLogin().catch(() => {
      setProcessing(false);
      setStartError(t('auth.telegram.errors.unavailable'));
    });
  };

  const message = startError ?? error;

  return (
    <div className="w-full">
      <AuthHeading subtitle={t('auth.telegram.subtitle')}>
        {t('auth.login.title')}
      </AuthHeading>

      <div className="flex flex-col gap-5">
        {message && <FormAlert>{message}</FormAlert>}

        <Button
          type="button"
          size="lg"
          block
          onClick={start}
          disabled={processing}
          aria-busy={processing || undefined}
          className="gap-3 bg-[#2AABEE]! hover:bg-[#229ED9]! active:bg-[#1E8FC4]!"
        >
          <TelegramLogo />
          {processing
            ? t('auth.telegram.redirecting')
            : t('auth.telegram.button')}
        </Button>

        <p className="text-center text-[15px] leading-6 text-muted">
          {t('auth.telegram.hint')}
        </p>
      </div>
    </div>
  );
}
