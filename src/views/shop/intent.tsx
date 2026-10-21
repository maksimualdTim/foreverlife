'use client';

import { useEffect, useRef, useState } from 'react';

import { useRouter } from 'next/navigation';
import { ShoppingBag } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import type { ShopPageProps } from '@/features/shop/types';
import { useRememberIntent, useShopUrls } from '@/features/shop/use-shop';
import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';

type Props = ShopPageProps & {
  intent: Record<string, string | number | null> & {
    action: 'cart' | 'favorites';
  };
  /** Guests are asked to sign in first; the action is replayed after. */
  guest: boolean;
};

/** Confirms an add-to-cart or favorite started from a shared link. */
export default function Intent({ intent, guest }: Props) {
  const { t } = useTranslation();
  const urls = useShopUrls();
  const router = useRouter();
  const rememberIntent = useRememberIntent();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const remembered = useRef(false);
  const { action, ...payload } = intent;
  const data = Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== null),
  );

  useEffect(() => {
    if (guest && !remembered.current) {
      remembered.current = true;
      void rememberIntent(action, data).catch(() => router.replace('/login'));
    }
  }, [action, data, guest, rememberIntent, router]);

  const confirm = () => {
    setPending(true);
    setError(null);
    api
      .post(
        action === 'favorites'
          ? `${urls.locale}/favorites`
          : `${urls.locale}/cart`,
        data,
      )
      .then(() =>
        router.push(action === 'favorites' ? urls.favorites : urls.cart),
      )
      .catch((failure: unknown) => {
        setPending(false);
        setError(
          isApiError(failure)
            ? (Object.values(failure.errors)[0] ?? failure.message)
            : String(failure),
        );
      });
  };

  return (
    <>
      <h1 className="sr-only">{t('store.intent.title')}</h1>
      <EmptyState
        icon={ShoppingBag}
        title={t('store.intent.title')}
        description={error ?? undefined}
        action={
          guest ? undefined : (
            <Button className="mt-2" disabled={pending} onClick={confirm}>
              {t(`store.intent.${action}`)}
            </Button>
          )
        }
      />
    </>
  );
}
