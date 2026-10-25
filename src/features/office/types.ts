export type UserRole =
  'partner' | 'accountant' | 'manager' | 'storekeeper' | 'admin';
export type OfficeRole = UserRole;

export type CurrentUser = {
  id: number;

  publicId: string | null;

  firstName: string;
  lastName: string;

  phone: string | null;

  role: UserRole;
  market: string;
  /** A Telegram account is linked (Mini App sign-in). */
  telegramLinked?: boolean;
};

export type RegionCode = 'UZ' | 'KZ';

export type CurrencyCode = 'UZS' | 'KZT';

export type ShoppingRegion = {
  code: RegionCode;
  currency: CurrencyCode;
  /** Internal rate: local currency per conventional unit (у.е.). */
  rate: string;
  /** Signed-in users are bound to the country of their phone number. */
  locked: boolean;
};

export type SharedPageProps = {
  locale: string;
  auth: {
    user: CurrentUser | null;
  };
  region: ShoppingRegion;
  cartCount: number;
};
