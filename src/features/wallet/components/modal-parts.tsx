import type { ReactNode } from 'react';

import { Modal } from '@heroui/react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

/** Large amount field (у.е.) used by the top-up and transfer dialogs. */
export function amountInputClass(invalid: boolean): string {
  return cn(
    'h-14 w-full rounded-control border bg-surface px-4 pr-16 text-xl font-bold text-ink tabular-nums outline-none transition-colors placeholder:text-subtle',
    'focus:ring-2',
    invalid
      ? 'border-red-600 focus:border-red-600 focus:ring-red-600/15'
      : 'border-line hover:border-line-strong focus:border-primary focus:ring-primary/15',
  );
}

/** Dialog heading with a description and a close button. */
export function WalletModalHeader({
  title,
  description,
  onClose,
  closeDisabled = false,
}: {
  title: string;
  description?: ReactNode;
  onClose?: () => void;
  closeDisabled?: boolean;
}) {
  const { t } = useTranslation();

  return (
    <Modal.Header>
      <div className="flex w-full items-start justify-between gap-4">
        <div className="min-w-0">
          <Modal.Heading className="text-2xl leading-tight font-extrabold tracking-tight text-ink">
            {title}
          </Modal.Heading>

          {description && (
            <p className="mt-1.5 text-[15px] leading-6 text-muted">
              {description}
            </p>
          )}
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            disabled={closeDisabled}
            className="-mt-1 -mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-lavender-soft hover:text-primary disabled:opacity-50"
          >
            <X aria-hidden="true" size={22} strokeWidth={1.75} />
            <span className="sr-only">{t('office.tree.close')}</span>
          </button>
        )}
      </div>
    </Modal.Header>
  );
}

export const walletDialogClass =
  'overflow-hidden rounded-card border border-line bg-surface shadow-float';
