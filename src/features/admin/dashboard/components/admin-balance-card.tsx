'use client';

import { useState } from 'react';

import { CirclePlus, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Panel } from '@/features/admin/components/panel';
import { TransferModal } from '@/features/wallet/components/TransferModal';
import { moneyToMinorUnits } from '@/features/wallet/money';
import { useFormatters } from '@/lib/format';

import { AdminTopUpModal } from './admin-top-up-modal';

/** The administrator's own balance: free top-up and transfers to partners. */
export function AdminBalanceCard({ balance }: { balance: string }) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  return (
    <>
      <Panel
        as="section"
        aria-labelledby="admin-balance-title"
        className="mb-6 flex flex-col gap-5 md:flex-row md:items-center md:justify-between"
      >
        <div className="min-w-0">
          <h2 id="admin-balance-title" className="text-[15px] text-muted">
            {t('ui.yourBalance')}
          </h2>
          <p className="mt-1 text-[2rem] leading-tight font-extrabold break-words text-ink tabular-nums sm:text-[2.5rem]">
            {units(balance)}
          </p>
        </div>
        <div className="grid shrink-0 gap-3 min-[400px]:grid-cols-2">
          <Button onClick={() => setTopUpOpen(true)}>
            <CirclePlus aria-hidden="true" size={20} strokeWidth={1.75} />
            {t('ui.topUp')}
          </Button>
          <Button
            variant="secondary"
            disabled={moneyToMinorUnits(balance) <= 0n}
            onClick={() => setTransferOpen(true)}
          >
            <Send aria-hidden="true" size={20} strokeWidth={1.75} />
            {t('ui.send')}
          </Button>
        </div>
      </Panel>

      <AdminTopUpModal isOpen={topUpOpen} onOpenChange={setTopUpOpen} />
      <TransferModal
        isOpen={transferOpen}
        onOpenChange={setTransferOpen}
        balance={balance}
      />
    </>
  );
}
