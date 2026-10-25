import type { UserRankValue } from '../users/types';

/** Rows per page, as in the legacy dashboard. */
export const GIFTS_PER_PAGE = 50;

/** A row of GET /admin/gift/users (legacy «light» user). */
export type GiftUser = {
  /** Public ID. */
  id: string;
  fio: string;
  phone: string;

  is_gift: boolean;
  gift_at: string | null;

  status: UserRankValue | null;
  status_awarded_at: string | null;
};

export type GiftUsersResponse = {
  items: GiftUser[];
  total: number;
};

export type GiftFilter = 'yes' | 'no';

export type GiftsFilters = {
  q: string | null;
  is_gift: GiftFilter | null;
  status: UserRankValue | null;
  status_date_from: string | null;
  status_date_to: string | null;
  page: number;
};
