import { useState } from 'react';

import {
  Check,
  ChevronDown,
  CircleCheck,
  GitBranch,
  LockKeyhole,
} from 'lucide-react';

import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

import { cn } from '@/components/ui/cn';
import { IconTile } from '@/components/ui/icon-tile';
import { StatColumns } from '@/components/ui/stat-list';
import { PageTitle } from '@/components/ui/typography';
import { Panel } from '@/features/office/components/panel';
import { formatOfficeDecimal, formatOfficeNumber } from '@/i18n/number';

import type {
  RequirementProgress,
  StatusOverview,
  StatusRequirement,
  StatusState,
} from '../types';

import type { PartnerStatusCode } from '@/features/partner-status/types';

import { PARTNER_STATUS_ICONS } from '@/features/partner-status/constants';

type StatusDashboardProps = {
  status: StatusOverview;
};

export function StatusDashboard({ status }: StatusDashboardProps) {
  const { t } = useTranslation();

  const [openStatuses, setOpenStatuses] = useState<Set<PartnerStatusCode>>(
    new Set(),
  );

  const firstUnachievedIndex = status.statuses.findIndex(
    (item) => !item.achieved,
  );

  const toggleStatus = (code: PartnerStatusCode) => {
    setOpenStatuses((current) => {
      const next = new Set(current);

      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }

      return next;
    });
  };

  function getStatusState(
    index: number,
    firstUnachievedIndex: number,
  ): StatusState {
    if (firstUnachievedIndex === -1) {
      return 'achieved';
    }

    if (index < firstUnachievedIndex) {
      return 'achieved';
    }

    if (index === firstUnachievedIndex) {
      return 'current';
    }

    return 'locked';
  }

  return (
    <>
      <PageTitle subtitle={t('office.status.description')}>
        {t('office.status.title')}
      </PageTitle>

      <div className="mb-4 grid gap-4 lg:mb-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-6">
        <Card tone="lavender" as="section" aria-labelledby="current-rank-title">
          <h2 id="current-rank-title" className="text-[15px] text-ink/70">
            {t('office.status.currentRank')}
          </h2>
          <div className="mt-2 flex items-center gap-3">
            {status.currentStatus.code !== 'none' && (
              <img
                src={PARTNER_STATUS_ICONS[status.currentStatus.code]}
                alt=""
                width={48}
                height={48}
                className="size-12 object-contain"
              />
            )}
            <p className="text-3xl font-extrabold tracking-tight text-primary-deep">
              {t(`office.status.ranks.${status.currentStatus.code}`)}
            </p>
          </div>
          {status.currentStatus.code === 'none' && (
            <p className="mt-3 text-[15px] leading-6 text-ink/75">
              {t('office.status.purchaseHint')}
            </p>
          )}
        </Card>

        <BranchVolumes left={status.leftVolume} right={status.rightVolume} />
      </div>

      <Panel
        padding="none"
        as="section"
        aria-labelledby="status-progress-title"
      >
        <div className="border-b border-line px-5 py-5 sm:px-6">
          <h2
            id="status-progress-title"
            className="text-xl font-bold text-ink sm:text-2xl"
          >
            {t('office.status.progressTitle')}
          </h2>

          <p className="mt-1 text-[15px] text-muted">
            {t('office.status.progressDescription')}
          </p>
        </div>

        <ul className="space-y-3 p-3 sm:p-5">
          {status.statuses.map((item, index) => {
            const state = getStatusState(index, firstUnachievedIndex);

            const isOpen = openStatuses.has(item.code);

            return (
              <StatusCard
                key={item.code}
                status={item}
                state={state}
                isOpen={isOpen}
                onToggle={() => {
                  if (state === 'locked') {
                    return;
                  }

                  toggleStatus(item.code);
                }}
              />
            );
          })}
        </ul>
      </Panel>
    </>
  );
}

function BranchVolumes({ left, right }: { left: string; right: string }) {
  const { t } = useTranslation();
  const volume = (value: string) => (
    <>
      {formatOfficeDecimal(value)}{' '}
      <span className="text-lg font-bold">
        {t('office.status.pointsShort')}
      </span>
    </>
  );
  const label = (side: 'left' | 'right') => (
    <span className="flex flex-col items-center gap-2.5">
      <IconTile
        icon={GitBranch}
        className={side === 'right' ? '-scale-x-100' : undefined}
      />
      {side === 'left'
        ? t('office.status.leftBranch')
        : t('office.status.rightBranch')}
    </span>
  );

  return (
    <Panel
      as="section"
      aria-labelledby="branch-volumes-title"
      className="flex flex-col"
    >
      <h2
        id="branch-volumes-title"
        className="mb-4 text-lg font-bold text-ink sm:text-xl"
      >
        {t('commerce.rankVolumes')}
      </h2>
      <StatColumns
        className="lg:my-auto"
        items={[
          { label: label('left'), value: volume(left) },
          { label: label('right'), value: volume(right) },
        ]}
      />
    </Panel>
  );
}

function StatusCard({
  status,
  state,
  isOpen,
  onToggle,
}: {
  status: StatusRequirement;

  state: StatusState;

  isOpen: boolean;

  onToggle: () => void;
}) {
  const { t } = useTranslation();

  const hasPartners = status.partners.items.length > 0;

  const statusName = t(`office.status.ranks.${status.code}`);

  const achieved = state === 'achieved';

  const current = state === 'current';

  const locked = state === 'locked';

  const partnersId = `status-partners-${status.code}`;

  return (
    <li
      className={cn(
        'overflow-hidden rounded-card border transition-colors duration-200',
        current
          ? 'border-line-strong bg-lavender-soft'
          : locked
            ? 'border-line bg-canvas'
            : 'border-line bg-surface',
      )}
    >
      <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-[220px_minmax(0,1fr)_88px] lg:items-center lg:gap-5">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={PARTNER_STATUS_ICONS[status.code]}
            alt=""
            width={48}
            height={48}
            loading="lazy"
            className={cn(
              'size-12 shrink-0 object-contain',
              locked && 'opacity-50 grayscale',
            )}
          />

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-bold text-ink">
              {statusName}
            </h3>

            <div className="mt-1">
              <StatusBadge state={state} />
            </div>
          </div>

          <StatusControls
            className="lg:hidden"
            achieved={achieved}
            current={current}
            locked={locked}
            hasPartners={hasPartners}
            isOpen={isOpen}
            onToggle={onToggle}
            controls={partnersId}
          />
        </div>

        {status.purchase ? (
          <RequirementProgressBar
            label={t('office.status.purchaseRequirement')}
            progress={status.purchase}
          />
        ) : (
          <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
            <RequirementProgressBar
              label={t('office.status.volumeRequirement')}
              progress={status.volume}
              suffix={t('office.status.pointsShort')}
            />

            <RequirementProgressBar
              label={t('office.status.partnersRequirement')}
              progress={status.partners}
            />
          </div>
        )}

        <StatusControls
          className="hidden justify-self-end lg:flex"
          achieved={achieved}
          current={current}
          locked={locked}
          hasPartners={hasPartners}
          isOpen={isOpen}
          onToggle={onToggle}
          controls={partnersId}
        />
      </div>

      {hasPartners && (
        <div
          id={partnersId}
          className={cn(
            'grid transition-[grid-template-rows] duration-200',
            isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
          )}
        >
          <div className="overflow-hidden" inert={!isOpen}>
            <div className="border-t border-line bg-canvas px-4 py-4 sm:px-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-[15px] font-bold text-ink">
                  {t('office.status.countedPartners')}
                </h4>

                <p className="text-sm text-muted">
                  {t('office.status.haveRequired', {
                    current: status.partners.current,

                    required: status.partners.required,
                  })}
                </p>
              </div>

              <ul className="divide-y divide-line overflow-hidden rounded-control border border-line bg-surface">
                {status.partners.items.map((partner) => (
                  <li
                    key={partner.publicId}
                    className="flex items-center justify-between gap-4 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-bold text-ink">
                        {partner.firstName} {partner.lastName}
                      </p>

                      <p className="mt-0.5 text-sm text-muted">
                        ID: {partner.publicId}
                      </p>
                    </div>

                    <Badge tone="lavender" size="sm">
                      {t(`office.status.ranks.${partner.statusCode}`)}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

function StatusControls({
  className,
  achieved,
  current,
  locked,
  hasPartners,
  isOpen,
  onToggle,
  controls,
}: {
  className?: string;
  achieved: boolean;
  current: boolean;
  locked: boolean;
  hasPartners: boolean;
  isOpen: boolean;
  onToggle: () => void;
  controls: string;
}) {
  const { t } = useTranslation();

  return (
    <div className={cn('flex shrink-0 items-center gap-2', className)}>
      <span
        aria-hidden="true"
        className="flex size-8 items-center justify-center"
      >
        {achieved && (
          <span className="flex size-8 items-center justify-center rounded-full bg-emerald-600 text-white">
            <Check size={17} strokeWidth={2.2} />
          </span>
        )}

        {current && (
          <span className="size-8 rounded-full border-2 border-primary/40 bg-white" />
        )}

        {locked && (
          <span className="flex size-8 items-center justify-center rounded-full bg-line text-muted">
            <LockKeyhole size={16} strokeWidth={1.75} />
          </span>
        )}
      </span>

      {!locked && hasPartners ? (
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={controls}
          onClick={onToggle}
          className="inline-flex size-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-lavender hover:text-primary"
        >
          <ChevronDown
            aria-hidden="true"
            size={20}
            strokeWidth={1.75}
            className={cn(
              'transition-transform duration-200',
              isOpen && 'rotate-180',
            )}
          />
          <span className="sr-only">
            {t(
              isOpen
                ? 'office.status.collapsePartners'
                : 'office.status.expandPartners',
            )}
          </span>
        </button>
      ) : (
        <span aria-hidden="true" className="size-11" />
      )}
    </div>
  );
}

function RequirementProgressBar({
  label,
  progress,
  suffix,
}: {
  label: string;

  progress: RequirementProgress;

  suffix?: string;
}) {
  const percent = getProgressPercent(progress);

  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="truncate text-sm text-muted">{label}</span>

        <span className="shrink-0 text-sm font-bold text-ink tabular-nums">
          {formatOfficeNumber(progress.current)}/
          {formatOfficeNumber(progress.required)}
          {suffix && <> {suffix}</>}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2.5 overflow-hidden rounded-full bg-lavender"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500"
          style={{
            width: `${percent}%`,
          }}
        />
      </div>

      <p className="mt-1.5 text-right text-xs font-medium text-muted tabular-nums">
        {percent}%
      </p>
    </div>
  );
}

function StatusBadge({ state }: { state: StatusState }) {
  const { t } = useTranslation();

  if (state === 'achieved') {
    return (
      <Badge tone="success" size="sm">
        <CircleCheck aria-hidden="true" size={13} strokeWidth={2} />

        {t('office.status.achieved')}
      </Badge>
    );
  }

  if (state === 'current') {
    return (
      <Badge tone="lavender" size="sm">
        {t('office.status.currentGoal')}
      </Badge>
    );
  }

  return (
    <Badge tone="muted" size="sm">
      <LockKeyhole aria-hidden="true" size={12} strokeWidth={1.75} />

      {t('office.status.locked')}
    </Badge>
  );
}

function getProgressPercent(progress: RequirementProgress): number {
  if (progress.required <= 0) {
    return 100;
  }

  return Math.min(
    100,
    Math.max(0, Math.round((progress.current / progress.required) * 100)),
  );
}
