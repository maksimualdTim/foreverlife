import { CirclePlus, Send, Upload, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';
import { Panel } from '@/features/office/components/panel';
import { useFormatters } from '@/lib/format';
import { useSession } from '@/lib/session/context';

import { moneyToMinorUnits } from '../money';

type Props = {
  balance: string;
  giftBalance: string;
  onTopUp: () => void;
  onSend: () => void;
};

/** «Ваш текущий баланс» with the top-up / send / withdraw actions. */
export function BalanceCard({ balance, giftBalance, onTopUp, onSend }: Props) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const { fundsLocked } = useSession().impersonation;
  const canSend = moneyToMinorUnits(balance) > 0n;

  return (
    <Panel
      as="section"
      padding="none"
      aria-labelledby="balance-title"
      className="flex flex-col p-4 min-[400px]:p-5 sm:p-6 lg:border-line-strong/60 lg:bg-lavender lg:p-8"
    >
      <h2
        id="balance-title"
        className="text-lg text-muted sm:text-xl lg:text-ink/70"
      >
        {t('cabinet.balance.current')}
      </h2>
      <p className="mt-5 text-center text-[3.25rem] leading-none font-extrabold tracking-tight break-words text-ink tabular-nums sm:text-7xl">
        {units(balance)}
      </p>
      <p className="mt-4 text-center text-lg text-ink/80 tabular-nums sm:text-xl">
        {t('cabinet.balance.gift', { amount: units(giftBalance) })}
      </p>

      <div
        role="group"
        aria-label={t('cabinet.balance.actions')}
        className="mt-7 grid grid-cols-3 gap-2 min-[400px]:gap-2.5 sm:gap-3 lg:mt-auto lg:pt-8"
      >
        <BalanceAction
          variant="primary"
          icon={CirclePlus}
          label={t('ui.topUp')}
          onClick={onTopUp}
          disabled={fundsLocked}
        />
        <BalanceAction
          variant="secondary"
          icon={Send}
          label={t('ui.send')}
          onClick={onSend}
          disabled={fundsLocked || !canSend}
        />
        <BalanceAction
          variant="secondary"
          icon={Upload}
          label={t('cabinet.balance.withdraw')}
          hint={t('shell.soon')}
          disabled
        />
      </div>
      {fundsLocked && (
        <p className="mt-4 text-center text-[15px] text-muted">
          {t('admin.impersonation.fundsLocked')}
        </p>
      )}
    </Panel>
  );
}

function BalanceAction({
  variant,
  icon: Icon,
  label,
  hint,
  onClick,
  disabled = false,
}: {
  variant: 'primary' | 'secondary';
  icon: LucideIcon;
  label: string;
  hint?: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-control px-1 py-3 text-sm leading-tight font-bold transition-colors select-none disabled:pointer-events-none min-[400px]:text-[15px] sm:min-h-26 sm:text-lg',
        variant === 'primary'
          ? 'bg-primary text-white hover:bg-primary-hover active:bg-primary-active'
          : 'bg-lavender-soft text-primary hover:bg-lavender lg:bg-surface lg:hover:bg-lavender-soft',
        hint ? 'disabled:opacity-60' : 'disabled:opacity-50',
      )}
    >
      <Icon aria-hidden="true" size={30} strokeWidth={1.75} />
      <span className="max-w-full">{label}</span>
      {hint && (
        <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] leading-none font-bold text-muted">
          {hint}
        </span>
      )}
    </button>
  );
}
