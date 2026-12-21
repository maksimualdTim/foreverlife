import type { Locale } from '@/i18n/config';
import type { CurrentUser, ShoppingRegion } from '@/features/office/types';

/** The visitor as the website chrome needs it (GET /api/v1/session). */
export type SessionData = {
  user: (CurrentUser & { locale?: string }) | null;
  region: ShoppingRegion;
  cartCount: number;
  impersonation: {
    active: boolean;
    /** A manager is signed in as the partner: no top-ups, transfers or purchases. */
    fundsLocked: boolean;
    user: { publicId: string; firstName: string; lastName: string } | null;
  };
  /** The language this page renders in. */
  locale: Locale;
  /** The cabinet runs as a Telegram Mini App. */
  telegram: boolean;
};
