import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import { officeDateParts } from '@/i18n/date';

const monthKeys = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
] as const;

/** Translation key of a standalone month name (1 = January). */
export function standaloneMonthKey(month: number): string {
  return `common.standaloneMonths.${monthKeys[month - 1] ?? 'january'}`;
}

/** «Октябрь 2026» for a month/year pair in the current language. */
export function useMonthLabel() {
  const { t } = useTranslation();

  return (month: number, year: number) =>
    `${t(standaloneMonthKey(month))} ${year}`;
}

/** «16.10.2026» in Tashkent time (deterministic for SSR and the browser). */
export function formatOfficeDay(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  const { day, month, year } = officeDateParts(date);

  return `${day}.${month}.${year}`;
}

/** «16.10.2026, 14:05» in Tashkent time. */
export function formatOfficeDateTime(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  const { day, month, year, hour, minute } = officeDateParts(date);

  return `${day}.${month}.${year}, ${hour}:${minute}`;
}

/** «16 октября» (with the year when it differs from `currentYear`). */
export function officeDayLabel(
  value: Date,
  t: TFunction,
  currentYear?: string,
): string {
  const { day, month, year } = officeDateParts(value);
  const monthName = t(`common.months.${monthKeys[Number(month) - 1]}`);

  return `${Number(day)} ${monthName}${currentYear && year !== currentYear ? ` ${year}` : ''}`;
}

/** «2026-10-16» day key in Tashkent time, for grouping. */
export function officeDayKey(value: Date): string {
  const { day, month, year } = officeDateParts(value);

  return `${year}-${month}-${day}`;
}

/** «14:05» in Tashkent time. */
export function officeTime(value: Date): string {
  const { hour, minute } = officeDateParts(value);

  return `${hour}:${minute}`;
}
