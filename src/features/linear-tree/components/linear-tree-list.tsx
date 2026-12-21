import { useTranslation } from 'react-i18next';

import type { LinearTreeNode } from '../types';
import { LinearNodeCard } from './linear-node-card';

type Props = {
  node: LinearTreeNode;
  collapsedIds: Set<string>;
  loadingIds: Set<string>;
  onToggle: (node: LinearTreeNode) => void;
  onOpen: (publicId: string) => void;
};

/** The linear tree as nested lists, level by level. */
export function LinearTreeList({
  node,
  collapsedIds,
  loadingIds,
  onToggle,
  onOpen,
}: Props) {
  const { t } = useTranslation();
  const isOpen = node.isExpanded && !collapsedIds.has(node.publicId);

  return (
    <div className="space-y-3">
      <LinearNodeCard
        node={node}
        isRoot={node.level === 0}
        isCollapsed={collapsedIds.has(node.publicId)}
        isLoading={loadingIds.has(node.publicId)}
        onToggle={onToggle}
        onOpen={onOpen}
        className="max-w-md"
      />
      {isOpen && node.children.length > 0 && (
        <div className="ml-3 space-y-3 border-l-2 border-gold pl-3">
          <p className="text-sm font-medium text-muted">
            {t('office.linearTree.level', { level: node.level + 1 })}
          </p>
          {node.children.map((child) => (
            <LinearTreeList
              key={child.publicId}
              node={child}
              collapsedIds={collapsedIds}
              loadingIds={loadingIds}
              onToggle={onToggle}
              onOpen={onOpen}
            />
          ))}
        </div>
      )}
    </div>
  );
}
