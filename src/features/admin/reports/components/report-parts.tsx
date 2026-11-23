'use client';

import type { ReactNode } from 'react';

import { RotateCcw, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { EmptyState } from '@/components/ui/empty-state';

import { Panel } from '../../components/panel';
import type { ReportUser } from '../types';

/** Filter panel with an optional «Сбросить фильтры» button. */
export function ReportFilters({
  label,
  columns,
  onReset,
  children,
}: {
  label: string;
  columns: string;
  onReset?: () => void;
  children: ReactNode;
}) {
  const { t } = useTranslation();

  return (
    <Panel as="section" padding="md" aria-label={label}>
      <div className={cn('grid gap-4 sm:grid-cols-2', columns)}>{children}</div>
      {onReset && (
        <div className="mt-4 flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            icon={<RotateCcw aria-hidden="true" size={17} strokeWidth={1.75} />}
          >
            {t('admin.users.resetFilters')}
          </Button>
        </div>
      )}
    </Panel>
  );
}

/** Small summary tiles above a report table. */
export function SummaryTiles({
  items,
}: {
  items: { label: string; value: ReactNode }[];
}) {
  return (
    <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-card border border-line bg-white px-4 py-3"
        >
          <dt className="text-[13px] leading-tight text-muted">{item.label}</dt>
          <dd className="mt-1 text-lg font-extrabold text-ink tabular-nums">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Report section that dims while the next page loads. */
export function ReportSection({
  label,
  loading,
  children,
}: {
  label: string;
  loading: boolean;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      aria-busy={loading || undefined}
      className={cn(
        'mt-5 transition-opacity',
        loading && 'pointer-events-none opacity-60',
      )}
    >
      {children}
    </section>
  );
}

export function ReportEmpty({
  icon,
  filtered,
  onReset,
}: {
  icon: LucideIcon;
  filtered: boolean;
  onReset: () => void;
}) {
  const { t } = useTranslation();

  return (
    <Panel>
      <EmptyState
        icon={icon}
        title={t('admin.reports.empty')}
        description={filtered ? t('admin.users.emptyHint') : undefined}
        action={
          filtered ? (
            <Button variant="secondary" onClick={onReset}>
              {t('admin.users.resetFilters')}
            </Button>
          ) : undefined
        }
      />
    </Panel>
  );
}

export function UserCell({ user }: { user: ReportUser }) {
  const { t } = useTranslation();

  return (
    <>
      <span className="block max-w-64 truncate font-bold text-ink">
        {user.name || t('admin.gifts.noName')}
      </span>
      <span className="block text-[13px] whitespace-nowrap text-muted tabular-nums">
        ID {user.public_id} · {user.phone}
      </span>
    </>
  );
}

export function LegacyBadge() {
  const { t } = useTranslation();

  return (
    <Badge tone="muted" size="sm">
      {t('admin.reports.legacy')}
    </Badge>
  );
}
