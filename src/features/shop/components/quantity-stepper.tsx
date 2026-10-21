import { Minus, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

const MAX = 10000;

/** «− 1 +» with an editable number in the middle. */
export function QuantityStepper({
  value,
  onChange,
  disabled = false,
  max = MAX,
  className,
}: {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  max?: number;
  className?: string;
}) {
  const { t } = useTranslation();
  const limit = Math.max(1, Math.min(max, MAX));
  const set = (next: number) =>
    onChange(Math.min(limit, Math.max(1, Math.trunc(next) || 1)));
  const button =
    'inline-flex size-11 shrink-0 items-center justify-center rounded-[0.75rem] bg-lavender-soft text-primary transition-colors hover:bg-lavender disabled:opacity-40';

  return (
    <div
      role="group"
      aria-label={t('store.product.quantity')}
      className={cn(
        'inline-flex items-center gap-1 rounded-control border border-line bg-white p-1',
        className,
      )}
    >
      <button
        type="button"
        className={button}
        disabled={disabled || value <= 1}
        onClick={() => set(value - 1)}
      >
        <Minus aria-hidden="true" size={20} strokeWidth={2} />
        <span className="sr-only">{t('store.product.decrease')}</span>
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={limit}
        value={value}
        disabled={disabled}
        aria-label={t('store.product.quantity')}
        onChange={(event) => set(Number(event.target.value))}
        className="h-11 w-12 [appearance:textfield] bg-transparent text-center text-lg font-bold text-ink tabular-nums outline-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-primary/30 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        className={button}
        disabled={disabled || value >= limit}
        onClick={() => set(value + 1)}
      >
        <Plus aria-hidden="true" size={20} strokeWidth={2} />
        <span className="sr-only">{t('store.product.increase')}</span>
      </button>
    </div>
  );
}
