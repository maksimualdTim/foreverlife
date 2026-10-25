/**
 * The part of Telegram's Mini App SDK (telegram-web-app.js) the cabinet uses.
 * initData is only ever sent to Laravel, which verifies its signature; the
 * user fields in initDataUnsafe are never trusted.
 */

type BackButton = {
  show(): void;
  hide(): void;
  onClick(callback: () => void): void;
  offClick(callback: () => void): void;
};

export type TelegramWebApp = {
  initData: string;
  version: string;
  platform: string;
  ready(): void;
  expand(): void;
  disableVerticalSwipes?: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  isVersionAtLeast(version: string): boolean;
  BackButton: BackButton;
};

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

export const TELEGRAM_SCRIPT = 'https://telegram.org/js/telegram-web-app.js?59';

/** The Mini App SDK when the page runs inside Telegram with launch data. */
export function telegramWebApp(): TelegramWebApp | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const app = window.Telegram?.WebApp;

  return app && app.initData !== '' ? app : null;
}

/** Waits for telegram-web-app.js (loaded before the page scripts) to expose initData. */
export async function waitForTelegram(timeoutMs = 3000): Promise<TelegramWebApp | null> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const app = telegramWebApp();
    if (app) {
      return app;
    }
    await new Promise((resolve) => window.setTimeout(resolve, 50));
  }

  return null;
}

/** Set on explicit sign-out so the Mini App does not sign the person straight back in. */
export const SIGNED_OUT_KEY = 'fl-telegram-signed-out';

export function rememberSignOut(): void {
  try {
    window.sessionStorage.setItem(SIGNED_OUT_KEY, '1');
  } catch {
    // Storage unavailable: the next launch signs in again, which is acceptable.
  }
}

export function signedOutHere(): boolean {
  try {
    return window.sessionStorage.getItem(SIGNED_OUT_KEY) === '1';
  } catch {
    return false;
  }
}

export function forgetSignOut(): void {
  try {
    window.sessionStorage.removeItem(SIGNED_OUT_KEY);
  } catch {
    // Nothing to forget.
  }
}
