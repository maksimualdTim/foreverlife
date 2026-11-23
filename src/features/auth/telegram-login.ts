import { api } from '@/lib/api/client';
import { safeReturnPath } from '@/lib/auth/return-path';

/** What Laravel answers once Telegram sent the browser back to /login/telegram. */
export type TelegramCallbackResult =
  { status: 'branch_selection_required' } | { status: 'registration_required' };

/** GET /api/v1/auth/telegram-login/registration: the registration after a first Telegram sign-in. */
export type TelegramRegistrationState = {
  phone: string;
  telegramUsername: string | null;
  draft: { first_name: string; last_name: string };
  offer: { version: string; locale: string; url: string };
};

/** Sign-in errors Laravel reports under `errors.auth`. */
export type TelegramAuthError = 'ACCOUNT_BLOCKED' | 'ACCOUNT_NOT_ACTIVE';

const NEXT_KEY = 'fl_login_next';

/**
 * Sends the browser to Telegram's authorization page. The page that asked
 * for sign-in (?next=) survives the round trip in sessionStorage, since the
 * redirect URI registered with Telegram cannot carry it.
 */
export async function startTelegramLogin(): Promise<void> {
  const next = safeReturnPath(
    new URLSearchParams(window.location.search).get('next'),
  );

  try {
    if (next === null) {
      sessionStorage.removeItem(NEXT_KEY);
    } else {
      sessionStorage.setItem(NEXT_KEY, next);
    }
  } catch {
    // Storage unavailable: sign-in still works, it just lands on the home page.
  }

  const { url } = await api.post<{ url: string }>('auth/telegram-login');

  window.location.assign(url);
}

/** The ?next= saved before leaving for Telegram (read once). */
export function takeLoginNext(): string | null {
  try {
    const next = safeReturnPath(sessionStorage.getItem(NEXT_KEY));
    sessionStorage.removeItem(NEXT_KEY);

    return next;
  } catch {
    return null;
  }
}

export function nextQueryFor(next: string | null): string {
  return next === null ? '' : `?next=${encodeURIComponent(next)}`;
}
