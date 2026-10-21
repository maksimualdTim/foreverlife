import { useTranslation } from 'react-i18next';

import { useSession } from '@/lib/session/context';
import { formatOfficeDecimal, formatOfficeNumber } from '@/i18n/number';

/** Parses a decimal string ("1234.5") into an integer scaled by 10^scale. */
function toScaled(value: string, scale: number): bigint {
  const normalized = value.trim() || '0';
  const negative = normalized.startsWith('-');
  const [integer = '0', fraction = ''] = normalized
    .replace(/^[+-]/, '')
    .split('.');
  const scaled =
    BigInt(integer || '0') * 10n ** BigInt(scale) +
    BigInt(fraction.padEnd(scale, '0').slice(0, scale) || '0');

  return negative ? -scaled : scaled;
}

/**
 * Converts conventional units into the local currency with the internal rate,
 * rounded half-up to whole currency units (как StorefrontPricing на сервере).
 */
export function unitsToLocal(units: string, rate: string): bigint {
  const product = toScaled(units, 2) * toScaled(rate, 4);
  const divisor = 10n ** 6n;
  const negative = product < 0n;
  const absolute = negative ? -product : product;
  const rounded = (absolute + divisor / 2n) / divisor;

  return negative ? -rounded : rounded;
}

/** «16,40», «2 300» — two decimals unless the amount is whole. */
export function formatAmount(value: string): string {
  const scaled = toScaled(value, 2);
  const negative = scaled < 0n;
  const absolute = negative ? -scaled : scaled;
  const minor = absolute % 100n;

  return `${negative ? '\u2212' : ''}${formatOfficeNumber(absolute / 100n)}${
    minor === 0n ? '' : `,${minor.toString().padStart(2, '0')}`
  }`;
}

/** Display helpers bound to the current locale and shopping region. */
export function useFormatters() {
  const { t } = useTranslation();
  const { region } = useSession();

  return {
    /** «2 300 у.е.» */
    units: (value: string) =>
      `${formatAmount(value)} ${t('shell.units.conventional')}`,

    /** «250 Б» */
    points: (value: string | number) =>
      `${formatOfficeDecimal(String(value))} ${t('shell.units.points')}`,

    /** «390 000 сум» — an amount already in the local currency. */
    local: (value: string | bigint) =>
      `${formatOfficeNumber(typeof value === 'bigint' ? value : toScaled(value, 0))} ${t(`shell.currencies.${region.currency}`)}`,

    /** Conventional units shown in the local currency by the internal rate. */
    unitsAsLocal: (value: string) =>
      `${formatOfficeNumber(unitsToLocal(value, region.rate))} ${t(`shell.currencies.${region.currency}`)}`,

    region,
  };
}
