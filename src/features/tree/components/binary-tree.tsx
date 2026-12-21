import { lazy, Suspense, useEffect, useState } from 'react';

import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/components/ui/empty-state';
import { PageTitle } from '@/components/ui/typography';
import { Panel } from '@/features/office/components/panel';

import { useBinaryTree } from '../hooks/use-binary-tree';
import { type TreeViewMode } from '../types';
import { AddPartnerModal } from './add-partner-modal';
import { PartnerDetailsModal } from './partner-details-modal';
import { TreeCanvasSkeleton, TreeLoading } from './tree-loading';
import { TreeKindSwitch } from './tree-kind-switch';
import { TreeMobileList } from './tree-mobile-list';
import { TreeToolbar } from './tree-tool-bar';

/** react-d3-tree measures the DOM: load it in the browser only. */
const TreeCanvas = lazy(() =>
  import('./tree-canvas').then((module) => ({ default: module.TreeCanvas })),
);

type BinaryTreeProps = {
  currentUserPublicId: string;
};

export function BinaryTree({ currentUserPublicId }: BinaryTreeProps) {
  const { t } = useTranslation();

  const [viewMode, setViewMode] = useState<TreeViewMode>('tree');

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => setIsMounted(true), []);

  const {
    rootNode,

    isViewingOwnTree,

    isLoading,
    error,

    selectedPartner,
    placementTarget,

    isPlacingPartner,

    searchResults,
    isSearching,

    searchPartners,
    selectRoot,
    resetToMyTree,

    toggleNode,

    openPartnerDetails,
    closePartnerDetails,

    openPlacement,
    closePlacement,
    placePartner,
  } = useBinaryTree(currentUserPublicId);

  if (!isMounted || (isLoading && !rootNode)) {
    return <TreeLoading />;
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <PageTitle
        subtitle={t('office.tree.description')}
        actions={<TreeKindSwitch active="binary" />}
      >
        {t('office.tree.title')}
      </PageTitle>

      <Panel padding="none" className="flex flex-1 flex-col overflow-hidden">
        <TreeToolbar
          searchResults={searchResults}
          isSearching={isSearching}
          onViewModeChange={setViewMode}
          viewMode={viewMode}
          isViewingOwnTree={isViewingOwnTree}
          onSearch={searchPartners}
          onSelectPartner={selectRoot}
          onReset={resetToMyTree}
        />

        <div className="relative min-h-0 flex-1">
          {error ? (
            <EmptyState
              title={t('office.tree.loadTreeError')}
              description={t(error)}
              className="min-h-[440px]"
            />
          ) : rootNode ? (
            <>
              {viewMode === 'tree' ? (
                <Suspense fallback={<TreeCanvasSkeleton />}>
                  <TreeCanvas
                    rootNode={rootNode}
                    onToggleNode={toggleNode}
                    onPartnerDetails={openPartnerDetails}
                    onAddPartner={openPlacement}
                  />
                </Suspense>
              ) : (
                <div className="p-4 sm:p-5">
                  <TreeMobileList
                    node={rootNode}
                    onToggle={toggleNode}
                    onDetails={openPartnerDetails}
                    onAdd={openPlacement}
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

      <PartnerDetailsModal
        partner={selectedPartner}
        isOpen={selectedPartner !== null}
        onClose={closePartnerDetails}
      />

      <AddPartnerModal
        target={placementTarget}
        isOpen={placementTarget !== null}
        isSubmitting={isPlacingPartner}
        onClose={closePlacement}
        onSubmit={placePartner}
      />
    </section>
  );
}
