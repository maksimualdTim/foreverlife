'use client';

import { useEffect, useState } from 'react';

import { useTranslation } from 'react-i18next';

import { FormAlert } from '@/features/auth/components/form-field';
import TelegramSignIn from '@/features/auth/components/telegram-sign-in';
import AuthLayout from '@/layouts/auth-layout';

/**
 * Sign-in with Telegram. `?notice=password-reset` was set by the recovery
 * screen after a successful reset; the notice is presentation state of this
 * page only.
 */
export default function LoginPage({
  notice,
  telegram = false,
}: {
  notice: string | null;
  /** Opened from the Telegram Mini App: signing in also links Telegram. */
  telegram?: boolean;
}) {
  const { t } = useTranslation();
  const [passwordReset] = useState(notice === 'password-reset');

  useEffect(() => {
    if (notice === null) {
      return;
    }

    // Shown once: a reload or a shared link does not repeat it.
    const url = new URL(window.location.href);
    url.searchParams.delete('notice');
    window.history.replaceState(window.history.state, '', url);
  }, [notice]);

  return (
    <AuthLayout>
      <div className="flex w-full flex-col gap-5">
        {telegram && (
          <FormAlert tone="info">{t('telegram.linkNotice')}</FormAlert>
        )}
        {passwordReset && (
          <FormAlert tone="success">{t('auth.recovery.success')}</FormAlert>
        )}
        <TelegramSignIn />
      </div>
    </AuthLayout>
  );
}
