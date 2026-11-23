'use client';

import { Fragment, useState } from 'react';

import { toast } from '@heroui/react';
import { useRouter } from 'next/navigation';
import { ChevronDown, Plane } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/components/ui/cn';
import { SelectField, TextField } from '@/features/auth/components/form-field';
import { formatOfficeNumber } from '@/i18n/number';
import { useFormatters } from '@/lib/format';

import { Panel } from '../../components/panel';
import { formatAdminDate, formatAdminDateTime } from '../../format';
import { rankCode } from '../../users/labels';
import UsersSearch from '../../users/components/users-search';
import { UsersPagination } from '../../users/components/users-pagination';
import {
  TRAVEL_RANKS,
  type Traveler,
  type TravelersResponse,
  type Trip,
} from '../types';
import { useReportQuery } from '../use-report-query';
import {
  LegacyBadge,
  ReportEmpty,
  ReportFilters,
  ReportSection,
  SummaryTiles,
  UserCell,
} from './report-parts';

const TRIP_COUNTS = [1, 2, 3, 4, 5, 6];

const FILTER_KEYS = [
  'traveled',
  'status',
  'from',
  'to',
  'q',
  'trips_count',
] as const;

function TraveledCheckbox({
  trip,
  busy,
  onToggle,
}: {
  trip: Trip;
  busy: boolean;
  onToggle: (trip: Trip, checked: boolean) => void;
}) {
  const { t } = useTranslation();

  return (
    <label className="inline-flex min-h-9 cursor-pointer flex-col justify-center has-[:disabled]:cursor-wait has-[:disabled]:opacity-60">
      <span className="inline-flex items-center gap-2 font-bold text-ink">
        <input
          type="checkbox"
          checked={trip.is_traveled}
          disabled={busy}
          onChange={(event) => onToggle(trip, event.target.checked)}
          className="size-5 shrink-0 cursor-pointer rounded accent-primary"
        />
        {busy
          ? t('admin.common.saving')
          : t('admin.reports.travelers.traveledShort')}
      </span>
      {trip.is_traveled && trip.traveled_at && (
        <span className="text-xs text-muted tabular-nums">
          {formatAdminDateTime(trip.traveled_at)}
        </span>
      )}
    </label>
  );
}

function Summary({ traveler }: { traveler: Traveler }) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const { summary } = traveler;
  const rows: [string, string | number][] = [
    [t('admin.reports.travelers.tripsTotal'), summary.trips_total],
    [t('admin.reports.travelers.used'), summary.trips_used],
    [t('admin.reports.travelers.left'), summary.trips_left],
    [t('admin.reports.travelers.amountTotal'), units(summary.amount_total)],
    [t('admin.reports.travelers.amountUsed'), units(summary.amount_used)],
    [t('admin.reports.travelers.amountLeft'), units(summary.amount_left)],
    [t('admin.reports.travelers.ordersCount'), traveler.orders.length],
  ];

  return (
    <dl className="grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5 text-[13px]">
      {rows.map(([label, value], index) => (
        <Fragment key={index}>
          <dt className="text-muted">{label}</dt>
          <dd className="text-right font-bold text-ink tabular-nums">
            {value}
          </dd>
        </Fragment>
      ))}
    </dl>
  );
}

function Trips({
  trips,
  busyId,
  onToggle,
}: {
  trips: Trip[];
  busyId: number | null;
  onToggle: (trip: Trip, checked: boolean) => void;
}) {
  const { t } = useTranslation();
  const { units } = useFormatters();

  if (trips.length === 0) {
    return (
      <p className="text-sm text-muted">
        {t('admin.reports.travelers.noTrips')}
      </p>
    );
  }

  return (
    <>
      <ul className="grid gap-2 sm:hidden">
        {trips.map((trip) => (
          <li
            key={trip.id}
            className="rounded-control border border-line px-3 py-2 text-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="whitespace-nowrap">
                <Badge tone="gold" size="sm">
                  {t(`admin.ranks.${rankCode(trip.rank)}`)}
                </Badge>{' '}
                <span className="text-[13px] text-muted tabular-nums">
                  #{trip.slot}
                </span>
              </span>
              <span className="font-bold text-ink tabular-nums">
                {units(trip.amount)}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="text-[13px] text-muted tabular-nums">
                {formatAdminDateTime(trip.awarded_at)}
              </span>
              <TraveledCheckbox
                trip={trip}
                busy={busyId === trip.id}
                onToggle={onToggle}
              />
            </div>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-control border border-line sm:block">
        <table className="w-full text-sm">
          <thead className="bg-canvas text-[13px] text-muted">
            <tr>
              {['rank', 'date', 'amount', 'traveled'].map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="px-3 py-1.5 text-left font-bold"
                >
                  {t(`admin.reports.travelers.trip.${column}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {trips.map((trip) => (
              <tr key={trip.id}>
                <td className="px-3 py-1.5 whitespace-nowrap">
                  <Badge tone="gold" size="sm">
                    {t(`admin.ranks.${rankCode(trip.rank)}`)}
                  </Badge>{' '}
                  <span className="text-[13px] text-muted tabular-nums">
                    #{trip.slot}
                  </span>
                </td>
                <td className="px-3 py-1.5 whitespace-nowrap text-muted tabular-nums">
                  {formatAdminDateTime(trip.awarded_at)}
                </td>
                <td className="px-3 py-1.5 font-bold whitespace-nowrap text-ink tabular-nums">
                  {units(trip.amount)}
                </td>
                <td className="px-3 py-1">
                  <TraveledCheckbox
                    trip={trip}
                    busy={busyId === trip.id}
                    onToggle={onToggle}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Orders({ traveler }: { traveler: Traveler }) {
  const { t } = useTranslation();
  const { units } = useFormatters();

  return (
    <div className="rounded-control border border-line bg-canvas p-3">
      <p className="mb-2 font-bold text-ink">
        {t('admin.reports.travelers.orders')}
      </p>
      {traveler.orders.length === 0 ? (
        <p className="text-sm text-muted">
          {t('admin.reports.travelers.noOrders')}
        </p>
      ) : (
        <ul className="grid gap-1.5 text-sm">
          {traveler.orders.map((order) => (
            <li
              key={order.public_id}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-control bg-white px-3 py-2"
            >
              <span className="font-bold text-ink tabular-nums">
                #{order.legacy_id ?? order.public_id}
              </span>
              {order.legacy_id !== null && <LegacyBadge />}
              <span className="text-muted">{t(`commerce.${order.type}`)}</span>
              <span className="text-muted tabular-nums">
                {formatAdminDateTime(order.created_at)}
              </span>
              <Badge
                tone={order.status === 'delivered' ? 'success' : 'lavender'}
                size="sm"
              >
                {t(`commerce.${order.status}`)}
              </Badge>
              <span className="ml-auto font-bold text-ink tabular-nums">
                {units(order.total)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** «Путешественники»: travel bonuses by partner, marked once the trip is taken. */
export default function TravelersTable({
  travelers,
  total_amount,
  filters,
}: TravelersResponse) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const router = useRouter();
  const query = useReportQuery();
  const [searchKey, setSearchKey] = useState(0);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<number | null>(null);
  const [items, setItems] = useState(travelers.data);
  const [loaded, setLoaded] = useState(travelers.data);

  if (loaded !== travelers.data) {
    setLoaded(travelers.data);
    setItems(travelers.data);
  }

  const filtered = FILTER_KEYS.some(
    (key) => filters[key] !== undefined && filters[key] !== 'all',
  );

  const reset = () => {
    setSearchKey((key) => key + 1);
    query.reset();
  };

  const toggleOrders = (id: string) =>
    setOpen((current) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });

  const setTrip = (id: number, changes: Partial<Trip>) =>
    setItems((current) =>
      current.map((traveler) => {
        if (!traveler.trips.some((trip) => trip.id === id)) {
          return traveler;
        }

        const trips = traveler.trips.map((trip) =>
          trip.id === id ? { ...trip, ...changes } : trip,
        );
        const used = trips.filter((trip) => trip.is_traveled);
        const sum = (list: Trip[]) =>
          list
            .reduce((total, trip) => total + Number(trip.amount), 0)
            .toFixed(2);

        return {
          ...traveler,
          trips,
          summary: {
            ...traveler.summary,
            trips_used: used.length,
            trips_left: trips.length - used.length,
            amount_used: sum(used),
            amount_left: sum(trips.filter((trip) => !trip.is_traveled)),
          },
        };
      }),
    );

  const toggleTrip = (trip: Trip, checked: boolean) => {
    setBusyId(trip.id);
    setTrip(trip.id, {
      is_traveled: checked,
      traveled_at: checked ? new Date().toISOString() : null,
    });

    api
      .patch<{ trip: Pick<Trip, 'id' | 'is_traveled' | 'traveled_at'> }>(
        `admin/reports/travelers/${trip.id}`,
        { traveled: checked },
      )
      .then(({ trip: saved }) => {
        setTrip(saved.id, saved);
        toast.success(
          t(
            checked
              ? 'admin.reports.travelers.markedToast'
              : 'admin.reports.travelers.unmarkedToast',
          ),
        );
        router.refresh();
      })
      .catch(() => {
        setTrip(trip.id, {
          is_traveled: trip.is_traveled,
          traveled_at: trip.traveled_at,
        });
        toast.danger(t('admin.common.actionFailed'));
      })
      .finally(() => setBusyId(null));
  };

  const period =
    filters.from || filters.to
      ? `${filters.from ? formatAdminDate(filters.from) : '…'} — ${filters.to ? formatAdminDate(filters.to) : '…'}`
      : t('admin.reports.travelers.wholePeriod');

  return (
    <>
      <ReportFilters
        label={t('admin.reports.filters')}
        columns="xl:grid-cols-[minmax(0,1.4fr)_repeat(5,minmax(0,1fr))]"
        onReset={filtered ? reset : undefined}
      >
        <UsersSearch
          key={searchKey}
          className="sm:col-span-2 xl:col-span-1"
          initialValue={filters.q ?? ''}
          onSearch={(q) => query.set({ q })}
        />
        <SelectField
          label={t('admin.reports.travelers.traveled')}
          value={filters.traveled ?? 'all'}
          onChange={(event) =>
            query.set({
              traveled:
                event.target.value === 'all' ? null : event.target.value,
            })
          }
        >
          <option value="all">{t('admin.reports.travelers.all')}</option>
          <option value="yes">{t('admin.reports.travelers.yes')}</option>
          <option value="no">{t('admin.reports.travelers.no')}</option>
        </SelectField>
        <SelectField
          label={t('admin.reports.travelers.status')}
          value={filters.status === undefined ? '' : String(filters.status)}
          onChange={(event) => query.set({ status: event.target.value })}
        >
          <option value="">{t('admin.reports.travelers.allStatuses')}</option>
          {TRAVEL_RANKS.map((rank) => (
            <option key={rank} value={rank}>
              {t(`admin.ranks.${rankCode(rank)}`)}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={t('admin.reports.travelers.tripsCount')}
          value={
            filters.trips_count === undefined ? '' : String(filters.trips_count)
          }
          onChange={(event) => query.set({ trips_count: event.target.value })}
        >
          <option value="">{t('admin.reports.travelers.allTrips')}</option>
          {TRIP_COUNTS.map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </SelectField>
        <TextField
          type="date"
          label={t('admin.reports.travelers.from')}
          value={filters.from ?? ''}
          max={filters.to ?? undefined}
          onChange={(event) => query.set({ from: event.target.value })}
        />
        <TextField
          type="date"
          label={t('admin.reports.travelers.to')}
          value={filters.to ?? ''}
          min={filters.from ?? undefined}
          onChange={(event) => query.set({ to: event.target.value })}
        />
      </ReportFilters>

      <SummaryTiles
        items={[
          {
            label: t('admin.reports.travelers.users'),
            value: formatOfficeNumber(travelers.total),
          },
          { label: t('admin.reports.amount'), value: units(total_amount) },
          {
            label: t('admin.reports.travelers.period'),
            value: <span className="text-base">{period}</span>,
          },
        ]}
      />

      <ReportSection label={t('admin.reports.list')} loading={query.loading}>
        {items.length === 0 ? (
          <ReportEmpty icon={Plane} filtered={filtered} onReset={reset} />
        ) : (
          <ul className="grid gap-3">
            {items.map((traveler) => {
              const id = traveler.user.public_id;
              const isOpen = open.has(id);

              return (
                <li key={id}>
                  <Panel padding="md">
                    <div className="grid gap-4 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)_minmax(0,14rem)]">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => toggleOrders(id)}
                        className="flex items-start gap-2 self-start text-left text-sm"
                      >
                        <ChevronDown
                          aria-hidden="true"
                          size={18}
                          className={cn(
                            'mt-0.5 shrink-0 text-muted transition-transform',
                            isOpen && 'rotate-180',
                          )}
                        />
                        <span className="min-w-0">
                          <UserCell user={traveler.user} />
                          <span className="mt-1 block text-[13px] text-primary">
                            {t(
                              isOpen
                                ? 'admin.reports.travelers.hideOrders'
                                : 'admin.reports.travelers.showOrders',
                            )}
                          </span>
                        </span>
                      </button>
                      <Trips
                        trips={traveler.trips}
                        busyId={busyId}
                        onToggle={toggleTrip}
                      />
                      <Summary traveler={traveler} />
                    </div>
                    {isOpen && (
                      <div className="mt-4">
                        <Orders traveler={traveler} />
                      </div>
                    )}
                  </Panel>
                </li>
              );
            })}
          </ul>
        )}

        <UsersPagination users={travelers} onPage={query.page} />
      </ReportSection>
    </>
  );
}
