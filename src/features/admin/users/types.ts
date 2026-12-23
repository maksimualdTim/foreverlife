export type UserRankValue = -1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

type UserRole = 'partner' | 'admin' | 'manager' | 'storekeeper' | 'accountant';

export type AdminUser = {
  id: string;

  firstName: string;
  lastName: string;

  phone: string;

  market: Market;

  balance: string;
  giftBalance: string;
  balanceReviewRequired: boolean;
  expectedIncome: string;

  sponsorId: string | null;

  rank: {
    value: UserRankValue;
    label: string;
  } | null;

  role: UserRole;

  leftVolume: string;
  rightVolume: string;

  leftVolumeWithoutUpgrade: string;
  rightVolumeWithoutUpgrade: string;

  /** Has a running package right now. */
  isActive: boolean;
  /** The package in effect: A (Start), B (Pro) or C (Elite). */
  program: UserProgram | null;
  programExpiresAt: string | null;

  isBanned: boolean;

  registeredAt: string;
};

export type UserProgram = 'A' | 'B' | 'C';

export type ActivityFilter = 'active' | 'inactive';

export type BanFilter = 'all' | 'banned' | 'not_banned';

export type AdminUserSort =
  | 'balance'
  | 'expected_income'
  | 'left_volume'
  | 'right_volume'
  | 'left_volume_without_upgrade'
  | 'right_volume_without_upgrade'
  | 'program_expires_at';

export type SortDirection = 'asc' | 'desc';

export type UsersFilters = {
  search: string | null;

  rank: UserRankValue | null;

  ban: 'banned' | 'not_banned' | null;

  market: Market | null;

  activity: ActivityFilter | null;

  program: UserProgram | null;

  /** Office dates (YYYY-MM-DD), both inclusive. */
  expires_from: string | null;
  expires_to: string | null;

  sort: AdminUserSort | null;

  direction: SortDirection;
};

export type Pagination<T> = {
  data: T[];

  current_page: number;
  last_page: number;

  per_page: number;
  total: number;

  from: number | null;
  to: number | null;
};

export type ImpersonationState = {
  active: boolean;

  user: {
    publicId: string;
    firstName: string;
    lastName: string;
  } | null;
};

export type Market = 'uz' | 'kz';

export type MarketFilter = 'all' | Market;
