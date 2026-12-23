import type { Pagination } from '../users/types';

/** Money columns of GET /admin/reports/statistics (у.е., two decimals). */
export const STATISTICS_MONEY_COLUMNS = [
  'travels',
  'auto',
  'islambek',
  'shohida',
  'step',
  'invite',
  'cashback',
  'pool',
  'packages',
  'upgrades',
  'turnover',
  'cards',
] as const;

export type StatisticsMoneyColumn = (typeof STATISTICS_MONEY_COLUMNS)[number];

export type StatisticsRow = { users: number } & Record<
  StatisticsMoneyColumn,
  string
>;

export type StatisticsResponse = {
  year: number;
  market: 'UZ' | 'KZ' | null;
  years: number[];
  months: (StatisticsRow & { month: number })[];
  totals: StatisticsRow;
};

export type ReportUser = { public_id: string; name: string; phone: string };

/** A package purchase or upgrade (order item); legacy rows keep their `za` id. */
export type PackageOrderRow = {
  id: number;
  order_id: string;
  legacy_id: number | null;
  package: string;
  name: string;
  amount: string;
  status: string;
  wallet: string;
  user: ReportUser;
  created_at: string;
};

export type PackageOrdersResponse = {
  orders: Pagination<PackageOrderRow>;
  packages: string[];
  total_amount: string;
  filters: { q?: string; package?: string };
};

export type BonusReportType = 'invite' | 'cashback' | 'step' | 'pool';

export type BonusRow = {
  id: string;
  source: 'legacy' | 'payout';
  user: ReportUser;
  title: string | null;
  counterparty: string | null;
  amount: string;
  is_paid: boolean;
  occurred_at: string;
  period: { starts_at: string; ends_at: string } | null;
};

export type BonusesResponse = {
  bonuses: Pagination<BonusRow>;
  total_amount: string;
  filters: { q?: string };
};

export type RankRow = {
  user: ReportUser;
  rank: number;
  awarded_at: string | null;
};

export type RanksResponse = {
  users: Pagination<RankRow>;
  filters: { rank?: number; q?: string; limit?: number };
};

export type Trip = {
  id: number;
  rank: number;
  slot: number;
  amount: string;
  awarded_at: string;
  is_traveled: boolean;
  traveled_at: string | null;
};

export type TravelerOrder = {
  public_id: string;
  legacy_id: number | null;
  type: string;
  status: string;
  total: string;
  created_at: string;
};

export type Traveler = {
  user: ReportUser;
  trips: Trip[];
  summary: {
    trips_total: number;
    trips_used: number;
    trips_left: number;
    amount_total: string;
    amount_used: string;
    amount_left: string;
  };
  orders: TravelerOrder[];
};

export type TravelersResponse = {
  travelers: Pagination<Traveler>;
  total_amount: string;
  filters: {
    traveled?: 'all' | 'yes' | 'no';
    status?: number;
    from?: string;
    to?: string;
    q?: string;
    trips_count?: number;
  };
};

/** Ranks that give a trip (Bronze … Emerald). */
export const TRAVEL_RANKS = [2, 3, 4, 5, 6, 7] as const;

export type PoolTierRow = {
  code: string;
  name: string;
  rank: number;
  /** PV each of the three largest branches must reach. */
  minimum: string;
  rate: string;
  fund: string;
  participants: number;
  share: string;
};

/** Funds of one network; accruals made before the networks were split have no market. */
export type PoolMarket = {
  market: 'UZ' | 'KZ' | null;
  company_pv: string;
  tiers: PoolTierRow[];
};

export type PoolBonusRun = {
  run_at: string;
  period: { starts_at: string; ends_at: string };
  paid: string;
  recipients: number;
  markets: PoolMarket[];
};

/** GET /admin/reports/pool-bonuses */
export type PoolBonusesResponse = {
  current: {
    period: { starts_at: string; ends_at: string };
    markets: PoolMarket[];
  };
  runs: PoolBonusRun[];
  total_paid: string;
};
