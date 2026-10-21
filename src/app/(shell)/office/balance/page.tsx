import type { BalancePageProps } from '@/features/wallet/types';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import BalancePage from '@/views/office/balance/index';

export const generateMetadata = () => privateMetadata('ui.balance');

export default async function Page() {
  const [balance, transactions] = await Promise.all([
    serverRead<Omit<BalancePageProps, 'transactions'>>('/balance'),
    serverRead<BalancePageProps['transactions']>('/transactions?limit=30'),
  ]);

  return (
    <BalancePage
      wallet={balance.wallet}
      summary={balance.summary}
      transactions={transactions}
    />
  );
}
