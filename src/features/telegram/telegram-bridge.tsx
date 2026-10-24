'use client';

import { useEffect, useState } from 'react';

import { usePathname, useRouter } from 'next/navigation';
import { Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import { useSession } from '@/lib/session/context';

import { Button } from '@/components/ui/button';

import { signedOutHere, telegramWebApp } from './web-app';

/** Pages where the Telegram Back Button stays hidden (the cabinet's top level). */
const ROOTS = new Set(['/office', '/login', '/tg']);

/**
 * Runs only in the Mini App: tells Telegram the page is ready, expands it,
 * maps Telegram's Back Button to browser history, and signs a returning
 * person in when their Telegram account is linked.
 */
export function TelegramBridge() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, impersonation } = useSession();

  useEffect(() => {
    const app = telegramWebApp();
    if (!app) {
      return;
    }
    app.ready();
    app.expand();
    if (app.isVersionAtLeast('7.7')) {
      app.disableVerticalSwipes?.();
    }
    if (app.isVersionAtLeast('6.1')) {
      app.setHeaderColor?.('#ffffff');
      app.setBackgroundColor?.('#f8f8fc');
    }
    document.documentElement.dataset.telegram = 'true';
  }, []);

  useEffect(() => {
    const app = telegramWebApp();
    if (!app || !app.isVersionAtLeast('6.1')) {
      return;
    }
    const back = () => router.back();
    if (ROOTS.has(pathname)) {
      app.BackButton.hide();
    } else {
      app.BackButton.show();
      app.BackButton.onClick(back);
    }

    return () => app.BackButton.offClick(back);
  }, [pathname, router]);

  useEffect(() => {
    const app = telegramWebApp();
    if (!app || user !== null || signedOutHere() || pathname === '/tg') {
      return;
    }
    // The session expired while the Mini App stayed open: sign in again with Telegram.
    api
      .post<{ status: string }>('auth/telegram', { init_data: app.initData }, { handleSessionErrors: false })
      .then((result) => {
        if (result.status === 'authenticated') {
          router.refresh();
        }
      })
      .catch(() => undefined);
  }, [user, pathname, router]);

  // A cabinet session from before this Telegram account was linked: ask, never link silently.
  return user !== null && user.telegramLinked === false && !impersonation.active && pathname !== '/tg' ? <LinkPrompt /> : null;
}

const DISMISSED_KEY = 'fl-telegram-link-dismissed';

function LinkPrompt() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useSession();
  const [state, setState] = useState<'pending' | 'ask' | 'busy' | 'hidden'>('pending');
  const [error, setError] = useState<string | null>(null);
  const app = state === 'pending' ? null : telegramWebApp();

  // Decided after mount: it depends on the Telegram SDK and session storage.
  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem(DISMISSED_KEY) === '1';
    } catch {
      // Ask again.
    }
    setState(dismissed || telegramWebApp() === null ? 'hidden' : 'ask');
  }, []);

  if (state === 'hidden' || state === 'pending' || app === null || user === null) {
    return null;
  }

  const link = () => {
    setState('busy');
    setError(null);
    api
      .post('telegram/link', { init_data: app.initData }, { handleSessionErrors: false })
      .then(() => {
        setState('hidden');
        router.refresh();
      })
      .catch((reason: unknown) => {
        setState('ask');
        setError(isApiError(reason) ? (Object.values(reason.errors)[0] ?? reason.message) : t('telegram.failed'));
      });
  };

  return (
    <div role="dialog" aria-labelledby="telegram-link-title" className="fixed inset-x-3 bottom-24 z-50 rounded-card border border-line bg-white p-4 shadow-float lg:bottom-6 lg:left-auto lg:w-96">
      <p id="telegram-link-title" className="flex items-center gap-2 font-bold text-ink">
        <Send aria-hidden="true" size={18} className="text-primary" />
        {t('telegram.linkTitle')}
      </p>
      <p className="mt-1 text-[15px] text-muted">{t('telegram.linkQuestion', { name: `${user.firstName} ${user.lastName}` })}</p>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      <div className="mt-3 flex gap-2">
        <Button size="sm" disabled={state === 'busy'} onClick={link}>
          {t('telegram.link')}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            try {
              window.sessionStorage.setItem(DISMISSED_KEY, '1');
            } catch {
              // Shown again next time.
            }
            setState('hidden');
          }}
        >
          {t('telegram.notNow')}
        </Button>
      </div>
    </div>
  );
}
