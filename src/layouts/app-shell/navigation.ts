import {
  Database,
  FileText,
  GraduationCap,
  Home,
  Info,
  Briefcase,
  Mail,
  Network,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Upload,
  UserRound,
  Users,
  UsersRound,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

export type ShellLink = {
  id: string;
  /** Translation key under `shell.` */
  labelKey: string;
  href: string;
  icon: LucideIcon;
  /** Shown as «Скоро», not clickable. */
  soon?: boolean;
};

export type ShellTab = ShellLink & {
  isActive: (pathname: string) => boolean;
};

const localized = (locale: string, path = '') => `/${locale}${path}`;

const shopPattern =
  /^\/(ru|uz|kk)\/(catalog|products|programs|packages|favorites|orders|shopping)(\/|$)/;

const cartPattern = /^\/(ru|uz|kk)\/(cart|checkout)(\/|$)/;

/** Mobile bottom navigation; the cabinet sidebar reuses the first four. */
export function shellTabs(locale: string): ShellTab[] {
  return [
    {
      id: 'payouts',
      labelKey: 'tabs.payouts',
      href: '/office',
      icon: Database,
      isActive: (pathname) => pathname === '/office',
    },
    {
      id: 'balance',
      labelKey: 'tabs.balance',
      href: '/office/balance',
      icon: Wallet,
      isActive: (pathname) => pathname.startsWith('/office/balance'),
    },
    {
      id: 'shop',
      labelKey: 'tabs.shop',
      href: localized(locale, '/catalog'),
      icon: ShoppingBag,
      isActive: (pathname) => shopPattern.test(pathname),
    },
    {
      id: 'tree',
      labelKey: 'tabs.tree',
      href: '/office/tree',
      icon: Network,
      isActive: (pathname) => pathname.startsWith('/office/tree'),
    },
    {
      id: 'cart',
      labelKey: 'tabs.cart',
      href: localized(locale, '/cart'),
      icon: ShoppingCart,
      isActive: (pathname) => cartPattern.test(pathname),
    },
  ];
}

export function siteLinks(locale: string): ShellLink[] {
  return [
    { id: 'home', labelKey: 'site.home', href: localized(locale), icon: Home },
    {
      id: 'catalog',
      labelKey: 'site.catalog',
      href: localized(locale, '/catalog'),
      icon: Package,
    },
    {
      id: 'about',
      labelKey: 'site.about',
      href: localized(locale, '/about'),
      icon: Info,
    },
    {
      id: 'business',
      labelKey: 'site.business',
      href: localized(locale, '/business'),
      icon: Briefcase,
    },
    {
      id: 'team',
      labelKey: 'site.team',
      href: localized(locale, '/team'),
      icon: UsersRound,
    },
    {
      id: 'contacts',
      labelKey: 'site.contacts',
      href: localized(locale, '/contacts'),
      icon: Mail,
    },
  ];
}

export const officeLinks: ShellLink[] = [
  {
    id: 'miti',
    labelKey: 'office.miti',
    href: '/office/miti',
    icon: GraduationCap,
  },
  {
    id: 'status',
    labelKey: 'office.status',
    href: '/office/status',
    icon: UserRound,
  },
  {
    id: 'verification',
    labelKey: 'office.verification',
    href: '/office/verification',
    icon: ShieldCheck,
    soon: true,
  },
  {
    id: 'orders',
    labelKey: 'office.orders',
    href: '/office/orders',
    icon: FileText,
  },
  {
    id: 'withdrawals',
    labelKey: 'office.withdrawals',
    href: '/office/withdrawals',
    icon: Upload,
    soon: true,
  },
  {
    id: 'partners',
    labelKey: 'office.partners',
    href: '/office/partners',
    icon: Users,
  },
  {
    id: 'settings',
    labelKey: 'tabs.settings',
    href: '/office/settings',
    icon: Settings,
  },
];

const localePrefix = /^\/(ru|uz|kk)(?=\/|$)/;

/** «/ru/catalog» → «/uz/catalog»; null when the path is not localized. */
export function swapLocale(
  pathWithQuery: string,
  locale: string,
): string | null {
  return localePrefix.test(pathWithQuery)
    ? pathWithQuery.replace(localePrefix, `/${locale}`)
    : null;
}
