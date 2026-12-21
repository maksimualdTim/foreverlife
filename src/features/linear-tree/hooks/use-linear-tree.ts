import { useCallback, useEffect, useRef, useState } from 'react';

import {
  getLinearTree,
  LINEAR_TREE_INITIAL_DEPTH,
  LINEAR_TREE_MAX_DEPTH,
} from '../api';
import type { LinearTreeNode, PoolProgress } from '../types';

function updateNode(
  node: LinearTreeNode,
  publicId: string,
  updater: (node: LinearTreeNode) => LinearTreeNode,
): LinearTreeNode {
  if (node.publicId === publicId) {
    return updater(node);
  }

  return {
    ...node,
    children: node.children.map((child) =>
      updateNode(child, publicId, updater),
    ),
  };
}

/** Shifts levels of a subtree loaded from one of the partners to the current root. */
function shiftLevels(node: LinearTreeNode, offset: number): LinearTreeNode {
  return {
    ...node,
    level: node.level + offset,
    children: node.children.map((child) => shiftLevels(child, offset)),
  };
}

/**
 * The linear tree loads its first levels at once; a partner's next level loads
 * when it is opened, so the whole structure is never requested in one go.
 */
export function useLinearTree(currentUserPublicId: string) {
  const [rootNode, setRootNode] = useState<LinearTreeNode | null>(null);
  const [pool, setPool] = useState<PoolProgress | null>(null);
  const [rootId, setRootId] = useState(currentUserPublicId);
  const [depth, setDepth] = useState(LINEAR_TREE_INITIAL_DEPTH);
  const [isLoading, setIsLoading] = useState(true);
  /** Translation key of the load error, if any. */
  const [error, setError] = useState<string | null>(null);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());
  const requestId = useRef(0);

  const loadTree = useCallback(async (publicId: string, levels: number) => {
    const current = ++requestId.current;

    setIsLoading(true);
    setError(null);

    try {
      const response = await getLinearTree(publicId, levels);

      if (current !== requestId.current) {
        return;
      }

      setRootNode(response.tree);
      setPool(response.pool);
      setRootId(publicId);
      setDepth(levels);
      setCollapsedIds(new Set());
    } catch {
      if (current === requestId.current) {
        setError('ui.treeLoadError');
      }
    } finally {
      if (current === requestId.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (currentUserPublicId) {
      void loadTree(currentUserPublicId, LINEAR_TREE_INITIAL_DEPTH);
    }
  }, [currentUserPublicId, loadTree]);

  /** Opens or closes a partner's team, loading its next level the first time. */
  const toggleNode = useCallback(
    async (node: LinearTreeNode) => {
      if (node.partnersCount === 0 || loadingIds.has(node.publicId)) {
        return;
      }

      if (node.isExpanded) {
        setCollapsedIds((ids) => {
          const next = new Set(ids);

          if (next.has(node.publicId)) {
            next.delete(node.publicId);
          } else {
            next.add(node.publicId);
          }

          return next;
        });

        return;
      }

      setLoadingIds((ids) => new Set(ids).add(node.publicId));

      try {
        const response = await getLinearTree(node.publicId, 1);
        const children = response.tree.children.map((child) =>
          shiftLevels(child, node.level),
        );

        setRootNode((root) =>
          root
            ? updateNode(root, node.publicId, (target) => ({
                ...target,
                isExpanded: true,
                children,
              }))
            : root,
        );
      } catch {
        setError('ui.treeLoadError');
      } finally {
        setLoadingIds((ids) => {
          const next = new Set(ids);

          next.delete(node.publicId);

          return next;
        });
      }
    },
    [loadingIds],
  );

  const canLoadMoreLevels = depth < LINEAR_TREE_MAX_DEPTH;

  return {
    rootNode,
    pool,
    isLoading,
    error,
    depth,
    collapsedIds,
    loadingIds,
    isViewingOwnTree: rootId === currentUserPublicId,
    canLoadMoreLevels,
    toggleNode,
    /** Re-reads the tree one level deeper. */
    loadMoreLevels: () => {
      if (canLoadMoreLevels) {
        void loadTree(rootId, depth + 1);
      }
    },
    openPartnerTree: (publicId: string) =>
      void loadTree(publicId, LINEAR_TREE_INITIAL_DEPTH),
    resetToMyTree: () =>
      void loadTree(currentUserPublicId, LINEAR_TREE_INITIAL_DEPTH),
  };
}
