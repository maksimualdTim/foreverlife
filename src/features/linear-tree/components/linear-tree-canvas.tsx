import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { LocateFixed, Minus, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Tree, {
  type RawNodeDatum,
  type RenderCustomNodeElementFn,
} from 'react-d3-tree';

import type { LinearTreeNode } from '../types';
import { LinearNodeCard } from './linear-node-card';

const CARD = { width: 264, height: 150 };

const NODE_SIZE = { x: 300, y: 230 };

const SEPARATION = { siblings: 1, nonSiblings: 1.1 };

const SCALE_EXTENT = { min: 0.2, max: 2 };

const INITIAL_ROOT_Y = 110;

type Props = {
  rootNode: LinearTreeNode;
  collapsedIds: Set<string>;
  loadingIds: Set<string>;
  onToggle: (node: LinearTreeNode) => void;
  onOpen: (publicId: string) => void;
};

type CanvasDatum = RawNodeDatum & {
  meta: { node: LinearTreeNode };
  children?: CanvasDatum[];
};

function toDatum(node: LinearTreeNode, collapsedIds: Set<string>): CanvasDatum {
  const isOpen = node.isExpanded && !collapsedIds.has(node.publicId);

  return {
    name: `${node.firstName} ${node.lastName}`.trim(),
    meta: { node },
    children: isOpen
      ? node.children.map((child) => toDatum(child, collapsedIds))
      : [],
  };
}

/** Partners on the widest drawn row, to fit the tree into the canvas. */
function countLeaves(datum: RawNodeDatum): number {
  return datum.children?.length
    ? datum.children.reduce((sum, child) => sum + countLeaves(child), 0)
    : 1;
}

/** The linear tree drawn top-down, like the binary tree canvas. */
export function LinearTreeCanvas({
  rootNode,
  collapsedIds,
  loadingIds,
  onToggle,
  onOpen,
}: Props) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: INITIAL_ROOT_Y });

  const data = useMemo(
    () => toDatum(rootNode, collapsedIds),
    [rootNode, collapsedIds],
  );
  const dataRef = useRef(data);

  useLayoutEffect(() => {
    dataRef.current = data;
  }, [data]);

  const centerTree = useCallback(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const { width } = container.getBoundingClientRect();
    const treeWidth = countLeaves(dataRef.current) * NODE_SIZE.x;
    const fittedZoom = Math.max(
      SCALE_EXTENT.min,
      Math.min(0.9, (width - 32) / treeWidth),
    );

    setZoom(fittedZoom);
    setTranslate({ x: width / 2, y: INITIAL_ROOT_Y * fittedZoom + 20 });
  }, []);

  useLayoutEffect(() => {
    centerTree();
  }, [centerTree, rootNode.publicId]);

  const renderNode = useCallback<RenderCustomNodeElementFn>(
    ({ nodeDatum }) => {
      const { node } = (nodeDatum as unknown as CanvasDatum).meta;

      return (
        <foreignObject
          x={-CARD.width / 2}
          y={-CARD.height / 2}
          width={CARD.width}
          height={CARD.height}
        >
          <LinearNodeCard
            node={node}
            isRoot={node.level === 0}
            isCollapsed={collapsedIds.has(node.publicId)}
            isLoading={loadingIds.has(node.publicId)}
            onToggle={onToggle}
            onOpen={onOpen}
          />
        </foreignObject>
      );
    },
    [collapsedIds, loadingIds, onOpen, onToggle],
  );

  const zoomButtonClass =
    'flex size-11 items-center justify-center rounded-[0.625rem] text-ink transition-colors hover:bg-lavender-soft hover:text-primary';

  return (
    <div
      ref={containerRef}
      className="relative h-[calc(100dvh-20rem)] min-h-[480px] w-full overflow-hidden bg-canvas/60"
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
        <button type="button" onClick={centerTree} className={zoomButtonClass}>
          <LocateFixed aria-hidden="true" size={18} strokeWidth={1.75} />
          <span className="sr-only">{t('office.tree.resetView')}</span>
        </button>
      </div>
      <p className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-lg bg-surface/90 px-2.5 py-1 text-sm text-muted">
        {t('office.tree.gesture')}
      </p>
      <Tree
        data={data}
        translate={translate}
        orientation="vertical"
        pathFunc="step"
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
        renderCustomNodeElement={renderNode}
        pathClassFunc={() => 'tree-connection'}
      />
    </div>
  );
}
