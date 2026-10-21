'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import { useSession } from '@/lib/session/context';

export type Shopper = 'guest' | 'partner' | 'staff';

type CartPayload =
  | { type: 'product_purchase'; product_id: number; quantity?: number }
  | { type: 'package_purchase'; package_variant_id: number }
  | {
      type: 'package_upgrade';
      upgrade_rule_id: number;
      entitlement_id: number;
    };

type FavoritePayload =
  | { type: 'product_purchase'; product_id: number }
  | { type: 'package_purchase'; package_id: number };

/** Localized shop URLs. */
export function useShopUrls() {
  const { locale } = useSession();
  const base = `/${locale}`;

  return {
    locale,
    catalog: `${base}/catalog`,
    cart: `${base}/cart`,
    checkout: `${base}/checkout`,
    favorites: `${base}/favorites`,
    /** Shareable link that asks a guest to sign in, then replays the action. */
    intent: (
      action: 'cart' | 'favorites',
      payload: Record<string, string | number | undefined>,
    ) =>
      `${base}/shopping/intent?${new URLSearchParams(
        Object.entries({ action, ...payload }).flatMap(([key, value]) =>
          value === undefined ? [] : [[key, String(value)]],
        ),
      ).toString()}`,
  };
}

/** Who is looking: guests and partners can buy, staff accounts cannot. */
export function useShopper(): Shopper {
  const { user } = useSession();

  if (user === null) {
    return 'guest';
  }

  return user.role === 'partner' ? 'partner' : 'staff';
}

/** «8 месяцев активности» */
export function useMonths() {
  const { t } = useTranslation();

  return (count: number) => t('store.months', { count });
}

/**
 * Remembers a guest's purchase or favorite in the workflow session, then
 * opens sign-in; Laravel replays it once the guest signs in or registers.
 */
export function useRememberIntent() {
  const router = useRouter();
  const { locale } = useSession();

  return useCallback(
    async (
      action: 'cart' | 'favorites',
      payload: Record<string, unknown>,
    ): Promise<void> => {
      await api.post(`${locale}/shopping/intent`, { ...payload, action });
      router.push('/login');
    },
    [locale, router],
  );
}

/**
 * Adds a product, a program set or an upgrade to the cart. Guests go through
 * the shopping intent (sign in, then the item is added).
 */
export function useAddToCart() {
  const urls = useShopUrls();
  const shopper = useShopper();
  const router = useRouter();
  const rememberIntent = useRememberIntent();
  const [pending, setPending] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const add = useCallback(
    async (payload: CartPayload, next?: 'checkout') => {
      setPending(true);
      setError(null);

      try {
        if (shopper === 'guest') {
          await rememberIntent('cart', payload);

          return;
        }

        await api.post(`${urls.locale}/cart`, payload);

        if (next === 'checkout') {
          router.push(urls.checkout);

          return;
        }

        // Cart badge and quotes come from the server.
        router.refresh();
        setAdded(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setAdded(false), 2500);
      } catch (failure) {
        setError(
          isApiError(failure)
            ? (Object.values(failure.errors)[0] ?? failure.message)
            : String(failure),
        );
      } finally {
        setPending(false);
      }
    },
    [rememberIntent, router, shopper, urls],
  );

  return { add, pending, added, error, shopper };
}

/** Optimistic favorite toggle (guests are sent to sign in first). */
export function useFavorite(payload: FavoritePayload, initial: boolean) {
  const urls = useShopUrls();
  const shopper = useShopper();
  const router = useRouter();
  const rememberIntent = useRememberIntent();
  const [favorited, setFavorited] = useState(initial);
  const [pending, setPending] = useState(false);
  const [seenInitial, setSeenInitial] = useState(initial);

  if (initial !== seenInitial) {
    setSeenInitial(initial);
    setFavorited(initial);
  }

  const toggle = useCallback(async () => {
    if (shopper === 'guest') {
      await rememberIntent('favorites', payload);

      return;
    }

    const next = !favorited;
    setFavorited(next);
    setPending(true);

    try {
      const result = await api.post<{ favorite: boolean }>(
        `${urls.locale}/favorites`,
        { ...payload, favorite: next },
      );
      setFavorited(result.favorite);
      router.refresh();
    } catch {
      setFavorited(!next);
    } finally {
      setPending(false);
    }
  }, [favorited, payload, rememberIntent, router, shopper, urls]);

  return { favorited, toggle, pending, shopper };
}
