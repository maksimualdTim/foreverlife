'use client';

import { useEffect, useState } from 'react';

import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import { safeReturnPath } from '@/lib/auth/return-path';

import Link from '@/components/link';
import { buttonClass } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';

import { forgetSignOut, waitForTelegram } from './web-app';

type State = 'loading' | 'unavailable' | 'error';

/**
 * Signs the person in with Telegram's signed launch data. A linked account
 * goes straight to the cabinet; otherwise the person signs in once with
 * Telegram Login, which saves this Telegram account on the account.
 */
export default function TelegramEntry() {
  const { t } = useTranslation();
  const [state, setState] = useState<State>('loading');

  useEffect(() => {
    let cancelled = false;
    const next =
      safeReturnPath(new URLSearchParams(window.location.search).get('next')) ??
      '/office';

    void (async () => {
      const app = await waitForTelegram();
      if (cancelled) {
        return;
      }
      if (app === null) {
        // Opened in a regular browser: the usual cabinet.
        window.location.replace(next);

        return;
      }
      app.ready();
      app.expand();
      forgetSignOut();

      try {
        const result = await api.post<{ status: string }>(
          'auth/telegram',
          { init_data: app.initData },
          { handleSessionErrors: false },
        );
        window.location.replace(
          result.status === 'authenticated'
            ? next
            : `/login?telegram=link&next=${encodeURIComponent(next)}`,
        );
      } catch (error) {
        if (!cancelled) {
          setState(
            isApiError(error) && error.status === 403 ? 'unavailable' : 'error',
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-canvas px-6 text-center">
      <Logo className="h-12" />
      {state === 'loading' ? (
        <p role="status" className="text-[17px] text-muted">
          {t('telegram.signingIn')}
        </p>
      ) : (
        <>
          <p role="alert" className="max-w-sm text-[17px] text-ink">
            {t(
              state === 'unavailable'
                ? 'telegram.accountUnavailable'
                : 'telegram.failed',
            )}
          </p>
          <Link href="/login?telegram=link" className={buttonClass()}>
            {t('telegram.signIn')}
          </Link>
        </>
      )}
    </main>
  );
}
