import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { TFunction } from 'i18next';
import {
  BadgeDollarSign,
  Building2,
  Gift,
  LoaderCircle,
  ReceiptText,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';

import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionTitle } from '@/components/ui/typography';
import { Panel } from '@/features/office/components/panel';
import {
  officeDayKey,
  officeDayLabel,
  officeTime,
} from '@/features/office/lib/period';
import { useFormatters } from '@/lib/format';

import { minorUnitsToDecimal, signedTransactionAmount } from '../money';
import type { LedgerTransaction, TransactionCursorPage } from '../types';

type Props = {
  initialPage: TransactionCursorPage;
  /** Year of «today» from the server, so dates render the same in SSR. */
  currentYear: string;
};

type TransactionGroup = {
  key: string;
  day: string;
  wallet: string;
  label: string;
  total: bigint;
  items: LedgerTransaction[];
};

/**
 * Ledger history grouped by day and wallet, loaded page by page with the
 * cursor API while scrolling.
 */
export function TransactionFeed({ initialPage, currentYear }: Props) {
  const { t } = useTranslation();
  const [items, setItems] = useState<LedgerTransaction[]>(initialPage.data);

  const [nextCursor, setNextCursor] = useState<string | null>(
    initialPage.meta.next_cursor,
  );

  const [hasMore, setHasMore] = useState(initialPage.meta.has_more);

  const [loading, setLoading] = useState(false);

  const [loadError, setLoadError] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setItems(initialPage.data);

    setNextCursor(initialPage.meta.next_cursor);

    setHasMore(initialPage.meta.has_more);
  }, [initialPage]);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore || !nextCursor) {
      return;
    }

    setLoading(true);
    setLoadError(false);

    try {
      const page = await api.get<TransactionCursorPage>('transactions', {
        limit: 30,
        cursor: nextCursor,
      });

      setItems((current) => {
        /*
         * На всякий случай защищаем UI
         * от повторяющихся элементов.
         */
        const known = new Set(current.map((item) => item.id));

        const fresh = page.data.filter((item) => !known.has(item.id));

        return [...current, ...fresh];
      });

      setNextCursor(page.meta.next_cursor);

      setHasMore(page.meta.has_more);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [hasMore, loading, nextCursor]);

  useEffect(() => {
    const node = sentinelRef.current;

    if (!node || !hasMore) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      {
        rootMargin: '300px 0px',
      },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [hasMore, loadMore]);

  const groups = useMemo(
    () => groupTransactions(items, t, currentYear),
    [items, t, currentYear],
  );

  return (
    <section aria-labelledby="transactions-title">
      <SectionTitle id="transactions-title">
        {t('cabinet.balance.transactions')}
      </SectionTitle>

      {groups.length === 0 ? (
        <Panel padding="none">
          <EmptyState
            title={t('cabinet.balance.noData')}
            description={t('ui.noOperationsDescription')}
          />
        </Panel>
      ) : (
        <div className="grid gap-4">
          {groups.map((group) => (
            <Panel
              key={group.key}
              padding="none"
              as="section"
              aria-label={group.label}
              className="overflow-hidden"
            >
              <DayHeader group={group} />

              <ul className="divide-y divide-line">
                {group.items.map((transaction) => (
                  <TransactionRow
                    key={transaction.id}
                    transaction={transaction}
                  />
                ))}
              </ul>
            </Panel>
          ))}
        </div>
      )}

      <div
        ref={sentinelRef}
        className="flex min-h-20 items-center justify-center"
      >
        {loading && (
          <LoaderCircle
            aria-hidden="true"
            className="size-6 animate-spin text-primary"
          />
        )}

        {loadError && (
          <Button variant="secondary" size="sm" onClick={() => void loadMore()}>
            {t('ui.retryLoading')}
          </Button>
        )}

        {!hasMore && items.length > 0 && (
          <span className="text-sm text-muted">{t('ui.endOfHistory')}</span>
        )}
      </div>
    </section>
  );
}

function DayHeader({ group }: { group: TransactionGroup }) {
  const { units } = useFormatters();
  const positive = group.total > 0n;

  return (
    <div className="flex items-center justify-between gap-4 border-b border-line bg-canvas px-4 py-3 sm:px-5">
      <h3 className="min-w-0">
        <span className="block text-[15px] font-bold text-ink sm:text-base">
          {group.day}
        </span>
        <span className="block text-sm text-muted">{group.wallet}</span>
      </h3>

      <p
        className={cn(
          'text-[15px] font-bold whitespace-nowrap tabular-nums',
          positive ? 'text-emerald-700' : 'text-ink',
        )}
      >
        {positive && '+'}
        {units(minorUnitsToDecimal(group.total))}
      </p>
    </div>
  );
}

function TransactionRow({ transaction }: { transaction: LedgerTransaction }) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const isCredit = transaction.direction === 'credit';

  const title = transactionTitle(transaction, t);

  const subtitle = transactionSubtitle(transaction, t);

  return (
    <li className="grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-4 sm:px-5">
      <TransactionIcon transaction={transaction} />

      <div className="min-w-0">
        <p className="line-clamp-2 text-[15px] leading-snug font-bold break-words text-ink sm:text-base">
          {title}
        </p>

        {subtitle && (
          <p className="mt-0.5 line-clamp-2 text-sm leading-5 text-muted">
            {subtitle}
          </p>
        )}
      </div>

      <div className="text-right">
        <p
          className={cn(
            'text-[15px] font-bold whitespace-nowrap tabular-nums sm:text-base',
            isCredit ? 'text-emerald-700' : 'text-red-700',
          )}
        >
          {isCredit ? '+' : '−'}
          {units(
            minorUnitsToDecimal(
              signedTransactionAmount(transaction.amount, 'credit'),
            ),
          )}
        </p>

        <p className="mt-0.5 text-sm text-muted tabular-nums">
          <time dateTime={transaction.occurred_at}>
            {officeTime(new Date(transaction.occurred_at))}
          </time>
        </p>
      </div>
    </li>
  );
}

function TransactionIcon({ transaction }: { transaction: LedgerTransaction }) {
  let icon: LucideIcon = Building2;
  let tone = 'bg-lavender text-primary';

  if (transaction.type === 'balance_top_up') {
    icon = BadgeDollarSign;
    tone = 'bg-emerald-50 text-emerald-700';
  } else if (transaction.type === 'order_payment') {
    icon = ReceiptText;
  } else if (transaction.counterparty.type === 'user') {
    icon = UserRound;
  } else if (
    transaction.type === 'bonus' ||
    transaction.type === 'cashback' ||
    transaction.type.endsWith('_bonus')
  ) {
    icon = Gift;
    tone = 'bg-gold-soft text-[#8a5a0b]';
  }

  const Icon = icon;

  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-11 items-center justify-center rounded-full sm:size-12',
        tone,
      )}
    >
      <Icon size={21} strokeWidth={1.75} />
    </span>
  );
}

function transactionTitle(
  transaction: LedgerTransaction,
  t: TFunction,
): string {
  if (transaction.type === 'order_payment') return t('commerce.order');
  if (transaction.type === 'cashback_bonus' || transaction.type === 'cashback')
    return t('cabinet.bonuses.cashback');
  if (transaction.type === 'invite_bonus') return t('cabinet.bonuses.invite');
  if (transaction.type === 'binary_bonus') return t('cabinet.bonuses.step');
  if (transaction.type === 'pool_bonus') return t('cabinet.bonuses.pool');
  if (transaction.type === 'legacy_import') return t('commerce.legacyImport');
  if (transaction.type === 'balance_top_up') {
    return t('ui.topUpHistory');
  }

  if (
    transaction.type === 'adjustment' &&
    transaction.subtype === 'payme_refund'
  ) {
    return t('ui.topUpReversed');
  }

  if (transaction.type === 'bonus') {
    return t('ui.bonus');
  }

  if (transaction.counterparty.type === 'system') {
    return t('ui.system');
  }

  if (transaction.counterparty.name) {
    return transaction.counterparty.name;
  }

  return transaction.direction === 'credit' ? t('ui.credit') : t('ui.transfer');
}

function transactionSubtitle(
  transaction: LedgerTransaction,
  t: TFunction,
): string | null {
  if (transaction.wallet) return t(`commerce.${transaction.wallet}`);
  /*
   * Description имеет приоритет.
   */
  if (transaction.description?.trim()) {
    return transaction.description.trim();
  }

  if (transaction.counterparty.type === 'user') {
    return transaction.direction === 'credit'
      ? t('ui.transferFromPartner')
      : t('ui.transferToPartner');
  }

  if (transaction.type === 'bonus') {
    return t('ui.bonusCredit');
  }

  if (transaction.type === 'cashback') {
    return t('ui.cashbackCredit');
  }

  if (transaction.counterparty.type === 'system') {
    return transaction.direction === 'credit'
      ? t('ui.systemCredit')
      : t('ui.systemDebit');
  }

  return null;
}

function groupTransactions(
  transactions: LedgerTransaction[],
  t: TFunction,
  currentYear: string,
): TransactionGroup[] {
  const groups = new Map<string, TransactionGroup>();

  for (const transaction of transactions) {
    const date = new Date(transaction.occurred_at);
    const wallet = transaction.wallet ?? 'regular_balance';

    const key = `${officeDayKey(date)}:${wallet}`;

    let group = groups.get(key);

    if (!group) {
      group = {
        key,
        day: officeDayLabel(date, t, currentYear),
        wallet: t(`commerce.${wallet}`),
        label: `${officeDayLabel(date, t, currentYear)}, ${t(`commerce.${wallet}`)}`,
        total: 0n,
        items: [],
      };

      groups.set(key, group);
    }

    group.items.push(transaction);

    group.total += signedTransactionAmount(
      transaction.amount,
      transaction.direction,
    );
  }

  return Array.from(groups.values());
}
