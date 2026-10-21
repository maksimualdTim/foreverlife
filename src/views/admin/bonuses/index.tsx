'use client';

import { useRouter } from 'next/navigation';
import Link from '@/components/link';
import { Inbox, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { EmptyState } from '@/components/ui/empty-state';
import { StatColumns } from '@/components/ui/stat-list';
import {
  AdminPageHeader,
  Panel,
  PanelHeader,
} from '@/features/admin/components/panel';
import {
  ErrorList,
  Pager,
  type PaginatorLink,
} from '@/features/admin/components/pager';
import { formatAdminDate, formatAdminDateTime } from '@/features/admin/format';
import { TextField } from '@/features/auth/components/form-field';
import { formatOfficeNumber } from '@/i18n/number';
import { useFormatters } from '@/lib/format';
import { useApiForm } from '@/lib/forms/use-api-form';

type Page<T> = { data: T[]; links: PaginatorLink[] };

type Period = {
  id: number;
  starts_at: string;
  ends_at: string;
  status: string;
};

type Tier = { minimum: string; rate: string };

type Props = {
  periods: Page<Period>;
  periodId: number | null;
  totals: { type: string; amount: string; recipients: number }[];
  activityCounts: { is_active: boolean; count: number }[];
  settlement: {
    started_at: string;
    completed_at: string | null;
    last_error: string | null;
  } | null;
  pendingEvents: Page<{
    id: number;
    type: string;
    attempts: number;
    last_error: string | null;
  }>;
  settings: { cashback_tiers: string | Tier[] } | null;
};

const BONUS_TYPES = ['cashback', 'invite', 'binary'] as const;

const STATUS_TONES: Record<string, BadgeTone> = {
  open: 'lavender',
  calculating: 'gold',
  settled: 'success',
};

const KNOWN_EVENTS = [
  'recalculate',
  'order_created',
  'settlement_started',
  'settlement_completed',
];

function parseTiers(settings: Props['settings']): Tier[] {
  const tiers = settings?.cashback_tiers;

  if (!tiers) {
    return [{ minimum: '0', rate: '' }];
  }

  return typeof tiers === 'string' ? (JSON.parse(tiers) as Tier[]) : tiers;
}

export default function Bonuses({
  periods,
  periodId,
  totals,
  activityCounts,
  settlement,
  pendingEvents,
  settings,
}: Props) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const router = useRouter();
  const form = useApiForm({ tiers: parseTiers(settings) });
  const fieldErrors = form.errors as Record<string, string | undefined>;

  const statusLabel = (status: string) =>
    ['open', 'calculating', 'settled'].includes(status)
      ? t(`admin.bonuses.status.${status}`)
      : status;

  const activity = (isActive: boolean) =>
    activityCounts.find((row) => row.is_active === isActive)?.count ?? 0;

  const updateTier = (index: number, field: keyof Tier, value: string) =>
    form.setData(
      'tiers',
      form.data.tiers.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row,
      ),
    );

  return (
    <>
      <AdminPageHeader
        title={t('admin.bonuses.title')}
        description={t('admin.bonuses.subtitle')}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid min-w-0 gap-5">
          <Panel as="section" aria-labelledby="bonus-periods-title">
            <PanelHeader
              id="bonus-periods-title"
              title={t('admin.bonuses.periods')}
            />

            {periods.data.length === 0 ? (
              <EmptyState title={t('admin.bonuses.noPeriods')} />
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-3">
                {periods.data.map((period) => {
                  const selected = period.id === periodId;

                  return (
                    <li key={period.id}>
                      <Link
                        href={`/office/admin/bonuses?period_id=${period.id}`}
                        scroll={false}
                        aria-current={selected ? 'true' : undefined}
                        className={cn(
                          'flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-control border px-4 py-2 text-[15px] transition-colors',
                          selected
                            ? 'border-line-strong bg-lavender text-primary-deep'
                            : 'border-line bg-white text-ink hover:border-line-strong hover:bg-lavender-soft',
                        )}
                      >
                        <span className="font-semibold tabular-nums">
                          {formatAdminDate(period.starts_at)} –{' '}
                          {formatAdminDate(period.ends_at)}
                        </span>
                        <Badge
                          size="sm"
                          tone={STATUS_TONES[period.status] ?? 'muted'}
                        >
                          {statusLabel(period.status)}
                        </Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}

            <Pager links={periods.links} />
          </Panel>

          <Panel as="section" aria-labelledby="bonus-credited-title">
            <PanelHeader
              id="bonus-credited-title"
              title={t('admin.bonuses.credited')}
            />

            <ul className="grid gap-3 sm:grid-cols-3">
              {BONUS_TYPES.map((type) => {
                const row = totals.find((item) => item.type === type);

                return (
                  <li
                    key={type}
                    className="rounded-control border border-line-strong/60 bg-lavender p-4"
                  >
                    <p className="text-[15px] font-bold text-primary-deep">
                      {t(`admin.bonuses.${type}`)}
                    </p>
                    <p className="mt-2 text-2xl font-extrabold text-primary-deep tabular-nums">
                      {units(row?.amount ?? '0')}
                    </p>
                    <p className="mt-1 text-sm text-ink/70">
                      {t('admin.bonuses.recipients', {
                        count: Number(row?.recipients ?? 0),
                      })}
                    </p>
                  </li>
                );
              })}
            </ul>

            <h3 className="mt-6 mb-3 text-lg font-bold text-ink">
              {t('admin.bonuses.activity')}
            </h3>
            <StatColumns
              className="rounded-control border border-line py-4"
              items={[
                {
                  label: t('admin.bonuses.active'),
                  value: formatOfficeNumber(activity(true)),
                },
                {
                  label: t('admin.bonuses.inactive'),
                  value: formatOfficeNumber(activity(false)),
                },
              ]}
            />

            {settlement && (
              <div className="mt-6">
                <h3 className="mb-3 text-lg font-bold text-ink">
                  {t('admin.bonuses.settlement')}
                </h3>
                <dl className="grid gap-x-6 gap-y-2 text-[15px] sm:grid-cols-2">
                  <div>
                    <dt className="text-muted">{t('admin.bonuses.started')}</dt>
                    <dd className="font-bold text-ink tabular-nums">
                      {formatAdminDateTime(settlement.started_at)}
                    </dd>
                  </div>
                  {settlement.completed_at && (
                    <div>
                      <dt className="text-muted">
                        {t('admin.bonuses.completed')}
                      </dt>
                      <dd className="font-bold text-ink tabular-nums">
                        {formatAdminDateTime(settlement.completed_at)}
                      </dd>
                    </div>
                  )}
                </dl>
                {settlement.last_error && (
                  <p className="mt-3 rounded-control bg-red-50 px-4 py-3 text-[15px] break-words text-red-800">
                    {settlement.last_error}
                  </p>
                )}
                <p className="mt-3 text-[15px] text-muted">
                  {t('admin.bonuses.manualUnlock')}
                </p>
                <Link
                  href="/office/admin/settings/maintenance"
                  className="mt-2 inline-flex min-h-11 items-center rounded-lg font-bold text-primary underline-offset-4 hover:text-primary-hover hover:underline"
                >
                  {t('admin.bonuses.maintenanceLink')}
                </Link>
              </div>
            )}
          </Panel>

          <Panel as="section" aria-labelledby="bonus-events-title">
            <PanelHeader
              id="bonus-events-title"
              title={t('admin.bonuses.pendingEvents')}
            />

            {pendingEvents.data.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title={t('admin.bonuses.noPendingEvents')}
              />
            ) : (
              <ul className="divide-y divide-line">
                {pendingEvents.data.map((event) => (
                  <li key={event.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[15px] font-semibold text-ink">
                        {KNOWN_EVENTS.includes(event.type)
                          ? t(`admin.bonuses.event.${event.type}`)
                          : event.type}
                      </span>
                      <Badge
                        size="sm"
                        tone={event.attempts > 0 ? 'gold' : 'muted'}
                      >
                        {t('admin.bonuses.attempts', { count: event.attempts })}
                      </Badge>
                    </div>
                    {event.last_error && (
                      <p className="mt-1.5 text-sm break-words text-red-700">
                        {event.last_error}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}

            <Pager links={pendingEvents.links} />
          </Panel>
        </div>

        <Panel
          as="section"
          aria-labelledby="bonus-tiers-title"
          className="xl:sticky xl:top-24"
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void form.patch('admin/bonus-settings', {
                onSuccess: () => router.refresh(),
              });
            }}
          >
            <PanelHeader
              id="bonus-tiers-title"
              title={t('admin.bonuses.tiers')}
              description={t('admin.bonuses.tiersHint')}
            />

            <div className="flex flex-col gap-3">
              {form.data.tiers.map((tier, index) => (
                <fieldset
                  key={index}
                  className="rounded-control border border-line p-3"
                >
                  <legend className="px-1 text-sm font-bold text-muted">
                    {t('admin.bonuses.tier', { index: index + 1 })}
                  </legend>
                  <div className="flex items-end gap-2">
                    <TextField
                      className="min-w-0 flex-1"
                      label={t('admin.bonuses.minimum')}
                      inputMode="decimal"
                      required
                      value={tier.minimum}
                      onChange={(event) =>
                        updateTier(index, 'minimum', event.target.value)
                      }
                      error={fieldErrors[`tiers.${index}.minimum`]}
                    />
                    <TextField
                      className="w-24 shrink-0"
                      label={t('admin.bonuses.percent')}
                      inputMode="decimal"
                      required
                      value={tier.rate}
                      onChange={(event) =>
                        updateTier(index, 'rate', event.target.value)
                      }
                      error={fieldErrors[`tiers.${index}.rate`]}
                    />
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          form.setData(
                            'tiers',
                            form.data.tiers.filter(
                              (_, rowIndex) => rowIndex !== index,
                            ),
                          )
                        }
                        className="mb-1 inline-flex size-11 shrink-0 items-center justify-center rounded-control text-red-700 transition-colors hover:bg-red-50"
                      >
                        <Trash2
                          aria-hidden="true"
                          size={20}
                          strokeWidth={1.75}
                        />
                        <span className="sr-only">
                          {t('admin.bonuses.removeTier', { index: index + 1 })}
                        </span>
                      </button>
                    )}
                  </div>
                </fieldset>
              ))}
            </div>

            <Button
              variant="ghost"
              className="mt-3"
              onClick={() =>
                form.setData('tiers', [
                  ...form.data.tiers,
                  { minimum: '', rate: '' },
                ])
              }
              icon={<Plus aria-hidden="true" size={18} strokeWidth={1.75} />}
            >
              {t('admin.bonuses.addTier')}
            </Button>

            {form.errors.tiers && (
              <div className="mt-3">
                <ErrorList errors={{ tiers: form.errors.tiers }} />
              </div>
            )}

            {form.recentlySuccessful && (
              <p
                role="status"
                className="mt-3 text-[15px] font-semibold text-emerald-800"
              >
                {t('admin.common.saved')}
              </p>
            )}

            <Button
              type="submit"
              block
              size="lg"
              className="mt-5"
              disabled={form.processing}
            >
              {form.processing
                ? t('admin.common.saving')
                : t('admin.common.save')}
            </Button>
          </form>
        </Panel>
      </div>
    </>
  );
}
