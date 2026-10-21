import { officeDateParts } from '@/i18n/date';
import { formatOfficeDecimal } from '@/i18n/number';

/** «16.10.2026, 21:09» in the office time zone (same on server and client). */
export function formatAdminDateTime(value: string | null | undefined): string {
  if (!value) {
    return '—';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  const { day, month, year, hour, minute } = officeDateParts(date);

  return `${day}.${month}.${year}, ${hour}:${minute}`;
}

/** «16.10.2026» in the office time zone. */
export function formatAdminDate(value: string | null | undefined): string {
  if (!value) {
    return '—';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  const { day, month, year } = officeDateParts(date);

  return `${day}.${month}.${year}`;
}

/** Decimal string or number → «1 234,5»; falls back to the raw value. */
export function formatAdminDecimal(
  value: string | number | null | undefined,
): string {
  try {
    return formatOfficeDecimal(String(value ?? '0'));
  } catch {
    return String(value ?? '');
  }
}
