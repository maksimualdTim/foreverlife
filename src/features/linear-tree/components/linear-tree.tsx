import { lazy, Suspense, useEffect, useState } from 'react';

import { Layers, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/components/ui/empty-state';
import { Segmented } from '@/components/ui/segmented';
import { PageTitle } from '@/components/ui/typography';
import { Panel } from '@/features/office/components/panel';
import { TreeKindSwitch } from '@/features/tree/components/tree-kind-switch';
import {
  TreeCanvasSkeleton,
  TreeLoading,
} from '@/features/tree/components/tree-loading';

import { useLinearTree } from '../hooks/use-linear-tree';
import type { LinearTreeViewMode } from '../types';
import { LinearTreeList } from './linear-tree-list';
import { PoolProgress } from './pool-progress';

/** react-d3-tree measures the DOM: load it in the browser only. */
const LinearTreeCanvas = lazy(() =>
  import('./linear-tree-canvas').then((module) => ({
    default: module.LinearTreeCanvas,
  })),
);

export function LinearTree({
  currentUserPublicId,
}: {
  currentUserPublicId: string;
}) {
  const { t } = useTranslation();
  const [viewMode, setViewMode] = useState<LinearTreeViewMode>('tree');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => setIsMounted(true), []);

  const {
    rootNode,
    pool,
    isLoading,
    error,
    depth,
    collapsedIds,
    loadingIds,
    isViewingOwnTree,
    canLoadMoreLevels,
    toggleNode,
    loadMoreLevels,
    openPartnerTree,
    resetToMyTree,
  } = useLinearTree(currentUserPublicId);

  if (!isMounted || (isLoading && !rootNode)) {
    return <TreeLoading />;
  }

  const buttonClass =
    'inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-[15px] font-bold text-primary transition-colors hover:bg-lavender-soft disabled:opacity-50';

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <PageTitle
        subtitle={t('office.linearTree.description')}
        actions={<TreeKindSwitch active="linear" />}
      >
        {t('office.tree.title')}
      </PageTitle>

      {pool && <PoolProgress pool={pool} isOwnTree={isViewingOwnTree} />}

      <Panel padding="none" className="flex flex-1 flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadMoreLevels}
              disabled={!canLoadMoreLevels || isLoading}
              className={buttonClass}
            >
              <Layers aria-hidden="true" size={17} />
              {t('office.linearTree.moreLevels')}
            </button>
            <span className="text-sm text-muted">
              {t('office.linearTree.levelsShown', { count: depth })}
            </span>
            {!isViewingOwnTree && (
              <button
                type="button"
                onClick={resetToMyTree}
                className={buttonClass}
              >
                <RotateCcw aria-hidden="true" size={17} />
                {t('office.tree.myTree')}
              </button>
            )}
          </div>
          <Segmented<LinearTreeViewMode>
            size="sm"
            label={t('office.linearTree.view')}
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: 'tree', label: t('office.linearTree.viewTree') },
              { value: 'list', label: t('office.linearTree.viewList') },
            ]}
          />
        </div>

        <div className="relative min-h-0 flex-1">
          {error && !rootNode ? (
            <EmptyState
              title={t('office.tree.loadTreeError')}
              description={t(error)}
              className="min-h-[440px]"
            />
          ) : rootNode ? (
            <>
              {viewMode === 'tree' ? (
                <Suspense fallback={<TreeCanvasSkeleton />}>
                  <LinearTreeCanvas
                    rootNode={rootNode}
                    collapsedIds={collapsedIds}
                    loadingIds={loadingIds}
                    onToggle={(node) => void toggleNode(node)}
                    onOpen={openPartnerTree}
                  />
                </Suspense>
              ) : (
                <div className="p-4 sm:p-5">
                  <LinearTreeList
                    node={rootNode}
                    collapsedIds={collapsedIds}
                    loadingIds={loadingIds}
                    onToggle={(node) => void toggleNode(node)}
                    onOpen={openPartnerTree}
                  />
                </div>
              )}
              {isLoading && (
                <div
                  role="progressbar"
                  aria-label={t('ui.loadingTree')}
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden bg-lavender"
                >
                  <div className="h-full w-1/3 animate-pulse bg-primary" />
                </div>
              )}
            </>
          ) : (
            <EmptyState
              title={t('office.tree.notFound')}
              description={t('office.tree.noData')}
              className="min-h-[440px]"
            />
          )}
        </div>
      </Panel>
    </section>
  );
}
