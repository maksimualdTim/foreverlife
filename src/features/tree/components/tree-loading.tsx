import { useTranslation } from 'react-i18next';

import { Skeleton } from '@/components/ui/empty-state';
import { PageTitle } from '@/components/ui/typography';
import { Panel } from '@/features/office/components/panel';

/** Server render and first paint of the tree page (data loads in the browser). */
export function TreeLoading() {
  const { t } = useTranslation();

  return (
    <section
      aria-busy="true"
      aria-label={t('ui.loadingTree')}
      className="flex min-h-0 flex-1 flex-col"
    >
      <PageTitle subtitle={t('office.tree.description')}>
        {t('office.tree.title')}
      </PageTitle>

      <Panel padding="none" className="flex flex-1 flex-col overflow-hidden">
        <div className="flex min-h-[4.75rem] shrink-0 items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <Skeleton className="h-12 min-w-0 flex-1 sm:max-w-[440px]" />
          <Skeleton className="size-12 shrink-0" />
          <Skeleton className="h-12 w-24 shrink-0" />
        </div>

        <TreeCanvasSkeleton />

        <span className="sr-only">{t('ui.loadingTreeDescription')}</span>
      </Panel>
    </section>
  );
}

/** Placeholder with the shape of a three-level binary tree. */
export function TreeCanvasSkeleton() {
  const lines: Array<[number, number, number, number]> = [
    [600, 138, 350, 315],
    [600, 138, 850, 315],
    [350, 365, 220, 545],
    [350, 365, 480, 545],
    [850, 365, 720, 545],
    [850, 365, 980, 545],
  ];
  const nodes: Array<[number, number]> = [
    [600, 110],
    [350, 340],
    [850, 340],
    [220, 570],
    [480, 570],
    [720, 570],
    [980, 570],
  ];

  return (
    <div className="relative h-[calc(100dvh-20rem)] min-h-[440px] flex-1 overflow-hidden bg-canvas/60 lg:h-[calc(100dvh-19rem)]">
      <svg
        viewBox="0 0 1200 720"
        preserveAspectRatio="xMidYMin meet"
        className="absolute inset-0 h-full w-full animate-pulse"
        aria-hidden="true"
      >
        {lines.map(([x1, y1, x2, y2], index) => (
          <line
            key={index}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="var(--color-primary)"
            strokeOpacity="0.12"
            strokeWidth="2"
          />
        ))}

        {nodes.map(([cx, cy], index) => (
          <circle
            key={index}
            cx={cx}
            cy={cy}
            r="30"
            fill="var(--color-lavender)"
          />
        ))}
      </svg>
    </div>
  );
}
