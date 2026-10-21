import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

import type { TFunction } from 'i18next';
import { LocateFixed, Minus, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Tree, {
  type RawNodeDatum,
  type RenderCustomNodeElementFn,
} from 'react-d3-tree';

import type {
  BinaryTreeSlot,
  EmptyTreeSlot as EmptyTreeSlotType,
  PartnerTreeNode,
  TreePlacementTarget,
} from '../types';
import { TreeNodeView } from './tree-node-view';
import { EmptyTreeSlot } from './empty-tree-slot';

const NODE_SIZE = {
  x: 380,
  y: 250,
};

const SEPARATION = {
  siblings: 1,
  nonSiblings: 1.15,
};

const SCALE_EXTENT = {
  min: 0.35,
  max: 2,
};

const INITIAL_ROOT_Y = 140;

type TreeCanvasProps = {
  rootNode: PartnerTreeNode;

  onToggleNode: (nodeId: string) => void | Promise<void>;

  onPartnerDetails: (node: PartnerTreeNode) => void;

  onAddPartner: (target: TreePlacementTarget) => void;
};

type PartnerCanvasDatum = RawNodeDatum & {
  meta: {
    type: 'partner';
    node: PartnerTreeNode;
  };

  children?: CanvasDatum[];
};

type EmptyCanvasDatum = RawNodeDatum & {
  meta: {
    type: 'empty';
    slot: EmptyTreeSlotType;
  };
};

type CanvasDatum = PartnerCanvasDatum | EmptyCanvasDatum;

function getSideOrder(slot: BinaryTreeSlot): number {
  return slot.side === 'left' ? 0 : 1;
}

function createEmptyDatum(
  slot: EmptyTreeSlotType,
  t: TFunction,
): EmptyCanvasDatum {
  return {
    name: slot.side === 'left' ? t('ui.addLeft') : t('ui.addRight'),

    meta: {
      type: 'empty',
      slot,
    },
  };
}

function createPartnerDatum(
  node: PartnerTreeNode,
  t: TFunction,
): PartnerCanvasDatum {
  const slots = [...node.children].sort(
    (a, b) => getSideOrder(a) - getSideOrder(b),
  );

  const children = node.isExpanded
    ? slots.map((slot): CanvasDatum => {
        if (slot.type === 'empty') {
          return createEmptyDatum(slot, t);
        }

        return createPartnerDatum(slot.node, t);
      })
    : [];

  return {
    name: `${node.firstName} ${node.lastName}`.trim(),

    meta: {
      type: 'partner',
      node,
    },

    children,
  };
}

export function TreeCanvas({
  rootNode,
  onToggleNode,
  onPartnerDetails,
  onAddPartner,
}: TreeCanvasProps) {
  const { t } = useTranslation();
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  const [translate, setTranslate] = useState({
    x: 0,
    y: INITIAL_ROOT_Y,
  });

  const treeData = useMemo<PartnerCanvasDatum>(
    () => createPartnerDatum(rootNode, t),
    [rootNode, t],
  );

  const centerTree = useCallback(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const { width } = container.getBoundingClientRect();

    const fittedZoom = Math.max(
      SCALE_EXTENT.min,
      Math.min(1, (width - 32) / 650),
    );
    setZoom(fittedZoom);
    setTranslate({
      x: width / 2 - 80 * fittedZoom,
      y: width < 640 ? 100 : INITIAL_ROOT_Y,
    });
  }, []);

  useLayoutEffect(() => {
    centerTree();
  }, [centerTree, rootNode.publicId]);

  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const observer = new ResizeObserver(() => {
      centerTree();
    });

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [centerTree]);

  const renderCustomNode = useCallback<RenderCustomNodeElementFn>(
    ({ nodeDatum }) => {
      const datum = nodeDatum as unknown as CanvasDatum;

      if (datum.meta.type === 'empty') {
        const slot = datum.meta.slot;

        return (
          <EmptyTreeSlot
            slot={slot}
            onAdd={() => {
              onAddPartner({
                parentPublicId: slot.parentPublicId,
                side: slot.side,
              });
            }}
          />
        );
      }

      const node = datum.meta.node;

      return (
        <TreeNodeView
          node={node}
          onToggle={() => {
            void onToggleNode(node.publicId);
          }}
          onDetails={() => {
            onPartnerDetails(node);
          }}
        />
      );
    },
    [onAddPartner, onPartnerDetails, onToggleNode],
  );

  const zoomButtonClass =
    'flex size-11 items-center justify-center rounded-[0.625rem] text-ink transition-colors hover:bg-lavender-soft hover:text-primary';

  return (
    <>
      <div
        ref={containerRef}
        className="relative h-[calc(100dvh-20rem)] min-h-[440px] w-full overflow-hidden bg-canvas/60 lg:h-[calc(100dvh-19rem)]"
      >
        <div className="absolute top-3 right-3 z-10 flex gap-0.5 rounded-control border border-line bg-surface p-1 shadow-card">
          <button
            type="button"
            onClick={() =>
              setZoom((value) => Math.max(SCALE_EXTENT.min, value - 0.15))
            }
            className={zoomButtonClass}
          >
            <Minus aria-hidden="true" size={18} strokeWidth={1.75} />
            <span className="sr-only">{t('office.tree.zoomOut')}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setZoom((value) => Math.min(SCALE_EXTENT.max, value + 0.15))
            }
            className={zoomButtonClass}
          >
            <Plus aria-hidden="true" size={18} strokeWidth={1.75} />
            <span className="sr-only">{t('office.tree.zoomIn')}</span>
          </button>
          <button
            type="button"
            onClick={centerTree}
            className={zoomButtonClass}
          >
            <LocateFixed aria-hidden="true" size={18} strokeWidth={1.75} />
            <span className="sr-only">{t('office.tree.resetView')}</span>
          </button>
        </div>
        <p className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-lg bg-surface/90 px-2.5 py-1 text-sm text-muted">
          {t('office.tree.gesture')}
        </p>
        <Tree
          data={treeData}
          translate={translate}
          orientation="vertical"
          pathFunc="straight"
          nodeSize={NODE_SIZE}
          separation={SEPARATION}
          scaleExtent={SCALE_EXTENT}
          zoom={zoom}
          onUpdate={({ zoom: currentZoom, translate: currentTranslate }) => {
            setZoom(currentZoom);
            setTranslate(currentTranslate);
          }}
          collapsible={false}
          zoomable
          draggable
          renderCustomNodeElement={renderCustomNode}
          pathClassFunc={() => 'tree-connection'}
        />
      </div>
    </>
  );
}
