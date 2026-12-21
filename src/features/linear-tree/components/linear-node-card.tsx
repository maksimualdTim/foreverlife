import { ChevronDown, ChevronUp, Loader2, Network } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';
import { useFormatters } from '@/lib/format';
import getStatusIconUrl from '@/features/tree/lib/get-status-icon-url';

import type { LinearTreeNode } from '../types';

type Props = {
  node: LinearTreeNode;
  isCollapsed: boolean;
  isLoading: boolean;
  isRoot?: boolean;
  onToggle: (node: LinearTreeNode) => void;
  onOpen: (publicId: string) => void;
  className?: string;
};

/** A partner of the linear tree with the PV of their whole team. */
export function LinearNodeCard({
  node,
  isCollapsed,
  isLoading,
  isRoot = false,
  onToggle,
  onOpen,
  className,
}: Props) {
  const { t } = useTranslation();
  const { points } = useFormatters();
  const fullName = `${node.firstName} ${node.lastName}`.trim();
  const statusIconUrl = getStatusIconUrl(node.status.code);
  const isOpen = node.isExpanded && !isCollapsed;

  return (
    <div
      className={cn(
        'flex h-full flex-col gap-2 rounded-control border bg-surface p-3 text-left shadow-card',
        isRoot ? 'border-primary' : 'border-line',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-lavender text-sm font-bold text-primary">
          <span aria-hidden="true">
            {node.firstName.charAt(0)}
            {node.lastName.charAt(0)}
          </span>
          <span
            role="img"
            aria-label={t(
              node.isActive ? 'commerce.active' : 'commerce.inactive',
            )}
            title={t(node.isActive ? 'commerce.active' : 'commerce.inactive')}
            className={cn(
              'absolute right-0 bottom-0 size-3 rounded-full border-2 border-white',
              node.isActive ? 'bg-emerald-600' : 'bg-muted',
            )}
          />
        </span>
        <span className="min-w-0 flex-1">
          <span
            className="block truncate text-[15px] leading-5 font-bold text-primary-deep"
            title={fullName}
          >
            {fullName}
          </span>
          <span className="flex items-center gap-1 text-[13px] leading-4 text-muted">
            {statusIconUrl ? (
              <img src={statusIconUrl} alt="" className="size-4" />
            ) : null}
            <span className="truncate">
              ID {node.publicId} · {node.status.name}
            </span>
          </span>
        </span>
        {!isRoot && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpen(node.publicId);
            }}
            title={t('office.linearTree.openTree', { name: fullName })}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-primary transition-colors hover:bg-lavender-soft"
          >
            <Network aria-hidden="true" size={17} strokeWidth={1.75} />
            <span className="sr-only">
              {t('office.linearTree.openTree', { name: fullName })}
            </span>
          </button>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-x-3 text-[13px] leading-5">
        <div className="min-w-0">
          <dt className="text-muted">{t('office.linearTree.teamPv')}</dt>
          <dd className="truncate font-bold text-ink">{points(node.teamPv)}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-muted">{t('office.linearTree.personalPv')}</dt>
          <dd className="truncate font-bold text-ink">
            {points(node.personalPv)}
          </dd>
        </div>
      </dl>

      {node.partnersCount > 0 ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggle(node);
          }}
          disabled={isLoading}
          aria-expanded={isOpen}
          className="mt-auto flex min-h-9 items-center justify-center gap-1.5 rounded-control bg-lavender-soft px-2 text-[13px] font-bold text-primary transition-colors hover:bg-lavender disabled:opacity-60"
        >
          {isLoading ? (
            <Loader2 aria-hidden="true" size={15} className="animate-spin" />
          ) : isOpen ? (
            <ChevronUp aria-hidden="true" size={15} />
          ) : (
            <ChevronDown aria-hidden="true" size={15} />
          )}
          {isOpen
            ? t('office.linearTree.collapse', { count: node.partnersCount })
            : node.isExpanded
              ? t('office.linearTree.show', { count: node.partnersCount })
              : t('office.linearTree.loadLevel', {
                  count: node.partnersCount,
                })}
        </button>
      ) : (
        <p className="mt-auto flex min-h-9 items-center justify-center text-[13px] text-muted">
          {t('office.linearTree.noPartners')}
        </p>
      )}
    </div>
  );
}
