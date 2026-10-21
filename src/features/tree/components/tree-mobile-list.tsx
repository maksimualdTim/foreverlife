import { ChevronDown, ChevronRight, Info, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

import type { PartnerTreeNode, TreePlacementTarget } from '../types';

type Props = {
  node: PartnerTreeNode;
  onToggle: (id: string) => void | Promise<void>;
  onDetails: (node: PartnerTreeNode) => void;
  onAdd: (target: TreePlacementTarget) => void;
};

export function TreeMobileList({ node, onToggle, onDetails, onAdd }: Props) {
  const { t } = useTranslation();
  const fullName = `${node.firstName} ${node.lastName}`.trim();

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 rounded-control border border-line bg-surface p-2.5 pl-3">
        <button
          type="button"
          onClick={() => void onToggle(node.publicId)}
          aria-expanded={node.isExpanded}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left"
        >
          {node.isExpanded ? (
            <ChevronDown
              aria-hidden="true"
              size={18}
              className="shrink-0 text-primary"
            />
          ) : (
            <ChevronRight
              aria-hidden="true"
              size={18}
              className="shrink-0 text-primary"
            />
          )}
          <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-lavender text-sm font-bold text-primary">
            <span aria-hidden="true">
              {node.firstName.charAt(0)}
              {node.lastName.charAt(0)}
            </span>
            <span
              role="img"
              aria-label={t(
                node.activity?.is_active
                  ? 'commerce.active'
                  : 'commerce.inactive',
              )}
              className={cn(
                'absolute right-0 bottom-0 size-3 rounded-full border-2 border-white',
                node.activity?.is_active ? 'bg-emerald-600' : 'bg-muted',
              )}
            />
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-bold break-words text-ink">
              {fullName}
            </span>
            <span className="mt-0.5 block text-sm text-muted">
              ID {node.publicId}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => onDetails(node)}
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-primary transition-colors hover:bg-lavender-soft"
        >
          <Info aria-hidden="true" size={19} strokeWidth={1.75} />
          <span className="sr-only">
            {t('office.tree.information', { name: fullName })}
          </span>
        </button>
      </div>
      {node.isExpanded &&
        node.children.map((slot) => (
          <div key={slot.side} className="ml-3 border-l-2 border-gold pl-3">
            <p className="mb-2 text-sm font-medium text-muted">
              {t(slot.side === 'left' ? 'ui.leftBranch' : 'ui.rightBranch')}
            </p>
            {slot.type === 'partner' ? (
              <TreeMobileList
                node={slot.node}
                onToggle={onToggle}
                onDetails={onDetails}
                onAdd={onAdd}
              />
            ) : (
              <button
                type="button"
                onClick={() =>
                  onAdd({
                    parentPublicId: slot.parentPublicId,
                    side: slot.side,
                  })
                }
                className="flex min-h-12 w-full items-center gap-2 rounded-control border border-dashed border-line-strong bg-surface px-3 text-left text-[15px] font-bold text-primary transition-colors hover:bg-lavender-soft"
              >
                <Plus aria-hidden="true" size={18} />
                {t(slot.side === 'left' ? 'ui.addLeft' : 'ui.addRight')}
              </button>
            )}
          </div>
        ))}
    </div>
  );
}
