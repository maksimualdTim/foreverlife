import type { AdminUserSort, UserProgram, UserRankValue } from './types';

/** PartnerRank values (App\Enums\PartnerRank) → translation codes. */
export const RANK_CODES: Record<UserRankValue, string> = {
  [-1]: 'none',
  0: 'partner',
  1: 'leader',
  2: 'bronze',
  3: 'silver',
  4: 'gold',
  5: 'platinum',
  6: 'ruby',
  7: 'emerald',
  8: 'brilliant',
  9: 'prime',
};

export const RANK_VALUES = Object.keys(RANK_CODES)
  .map(Number)
  .sort((a, b) => a - b) as UserRankValue[];

export const USER_ROLES = [
  'partner',
  'manager',
  'accountant',
  'storekeeper',
  'admin',
] as const;

export const SORT_KEYS: AdminUserSort[] = [
  'balance',
  'expected_income',
  'left_volume',
  'right_volume',
  'left_volume_without_upgrade',
  'right_volume_without_upgrade',
  'program_expires_at',
];

export const PROGRAMS: UserProgram[] = ['A', 'B', 'C'];

export function rankCode(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return 'none';
  }

  return RANK_CODES[value as UserRankValue] ?? 'none';
}

export function marketCode(
  market: string | null | undefined,
): 'UZ' | 'KZ' | null {
  const code = (market ?? '').toUpperCase();

  return code === 'UZ' || code === 'KZ' ? code : null;
}
