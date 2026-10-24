import 'server-only';

import {
  ACCESS_COOKIE,
  FLOW_COOKIE,
  LOCALE_COOKIE,
  REFRESH_COOKIE,
  REGION_COOKIE,
  TELEGRAM_COOKIE,
  decodeRefresh,
} from '@/lib/auth/cookies';
import { isLocale } from '@/i18n/config';

type CookieReader = { get(name: string): { value: string } | undefined };

/** What the incoming request's cookies say about the visitor. */
export function readCredentials(cookies: CookieReader) {
  const region = cookies.get(REGION_COOKIE)?.value;
  const locale = cookies.get(LOCALE_COOKIE)?.value;

  return {
    accessToken: cookies.get(ACCESS_COOKIE)?.value ?? null,
    refresh: decodeRefresh(cookies.get(REFRESH_COOKIE)?.value),
    flowToken: cookies.get(FLOW_COOKIE)?.value ?? null,
    locale: isLocale(locale) ? locale : null,
    region: region === 'UZ' || region === 'KZ' ? region : null,
    /** The cabinet runs inside Telegram (set by the /tg entry). */
    telegram: cookies.get(TELEGRAM_COOKIE)?.value === '1',
  };
}
