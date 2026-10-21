'use client';

import { useState } from 'react';

import { useRouter } from 'next/navigation';
import { Building2, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import {
  continueAfterSignIn,
  nextQuery,
  type SignedInResult,
} from '@/lib/auth/after-sign-in';

import { IconTile } from '@/components/ui/icon-tile';

import { AuthHeading } from './auth-heading';

type Account = {
  market: string;
  publicId: string;
  firstName: string;
  lastName: string;
};

export type Props = {
  accounts: Account[];
};

/** Choice between the UZ and KZ accounts registered on one phone number. */
export default function SelectBranch({ accounts }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const [pendingMarket, setPendingMarket] = useState<string | null>(null);

  const select = (market: string) => {
    setPendingMarket(market);
    api
      .post<SignedInResult>('login/branch', { market })
      .then(continueAfterSignIn)
      .catch(() => {
        // The pending choice expired or the account is unavailable.
        setPendingMarket(null);
        router.replace(`/login${nextQuery()}`);
      });
  };

  return (
    <div className="w-full">
      <AuthHeading subtitle={t('auth.branch.description')}>
        {t('auth.branch.heading')}
      </AuthHeading>

      <ul className="flex flex-col gap-3">
        {accounts.map((account) => (
          <li key={account.market}>
            <button
              type="button"
              onClick={() => select(account.market)}
              disabled={pendingMarket !== null}
              aria-busy={pendingMarket === account.market || undefined}
              className="flex w-full items-center gap-4 rounded-card border border-line bg-white p-4 text-left shadow-card transition-colors hover:border-line-strong hover:bg-lavender-soft disabled:opacity-60 sm:p-5"
            >
              <IconTile icon={Building2} />
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold text-ink">
                  {account.market === 'UZ' || account.market === 'KZ'
                    ? t(`auth.markets.${account.market}`)
                    : account.market}
                </span>
                <span className="mt-0.5 block text-[15px] text-muted">
                  {account.firstName} {account.lastName} ·{' '}
                  {t('auth.branch.accountId', { id: account.publicId })}
                </span>
              </span>
              <ChevronRight
                aria-hidden="true"
                size={22}
                strokeWidth={1.75}
                className="shrink-0 text-muted"
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
