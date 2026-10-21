'use client';

import { useState } from 'react';

import { useTranslation } from 'react-i18next';

import { PageTitle } from '@/components/ui/typography';
import { BalanceCard } from '@/features/wallet/components/BalanceCard';
import { MonthlySummary } from '@/features/wallet/components/MonthlySummary';
import { PaymeTopUpModal } from '@/features/wallet/components/PaymeTopUpModal';
import { TransactionFeed } from '@/features/wallet/components/TransactionFeed';
import { TransferModal } from '@/features/wallet/components/TransferModal';
import type { BalancePageProps } from '@/features/wallet/types';

export default function BalancePage({
  wallet,
  summary,
  transactions,
}: BalancePageProps) {
  const { t } = useTranslation();
  const [transferOpen, setTransferOpen] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);

  return (
    <>
      <PageTitle>{t('ui.balance')}</PageTitle>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-6">
        <BalanceCard
          balance={wallet.balance}
          giftBalance={wallet.gift_balance}
          onTopUp={() => setTopUpOpen(true)}
          onSend={() => setTransferOpen(true)}
        />

        <MonthlySummary
          income={summary.income}
          expense={summary.expense}
          from={summary.from}
        />
      </div>

      <div className="mt-8 lg:mt-10">
        <TransactionFeed
          initialPage={transactions}
          currentYear={summary.from.slice(0, 4)}
        />
      </div>

      <TransferModal
        isOpen={transferOpen}
        onOpenChange={setTransferOpen}
        balance={wallet.balance}
      />

      <PaymeTopUpModal isOpen={topUpOpen} onOpenChange={setTopUpOpen} />
    </>
  );
}
