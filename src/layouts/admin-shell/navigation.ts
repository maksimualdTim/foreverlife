import {
  Award,
  BarChart3,
  Banknote,
  CalendarDays,
  ChartPie,
  CircleArrowUp,
  Clapperboard,
  Coins,
  FileText,
  FolderOpen,
  Footprints,
  Gift,
  Globe,
  House,
  GraduationCap,
  LayoutGrid,
  Layers,
  ListOrdered,
  MapPin,
  Megaphone,
  Newspaper,
  Package,
  PackageCheck,
  Plane,
  ShieldCheck,
  Settings,
  UserPlus,
  UserRound,
  Users,
  Wallet,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

import type { UserRole } from '@/features/office/types';
import { ADMIN_HOME } from '@/lib/auth/home-path';

export type AdminNavItem = {
  id: string;
  /** Translation key under `admin.shell.nav.` */
  labelKey: string;
  href: string;
  icon: LucideIcon;
  /** Shown as «Скоро», not clickable. */
  soon?: boolean;
};

export type AdminNavSection = {
  id: string;
  /** Translation key under `admin.shell.sections.` */
  labelKey: string;
  items: AdminNavItem[];
};

const home: AdminNavItem = {
  id: 'home',
  labelKey: 'home',
  href: ADMIN_HOME,
  icon: House,
};

const users: AdminNavItem = {
  id: 'users',
  labelKey: 'users',
  href: '/office/admin/users',
  icon: Users,
};

const gifts: AdminNavItem = {
  id: 'gifts',
  labelKey: 'gifts',
  href: '/office/admin/gifts',
  icon: Gift,
};

const finance: AdminNavItem = {
  id: 'finance',
  labelKey: 'finance',
  href: '/office/admin/finance',
  icon: Wallet,
  soon: true,
};

/** Reports restored from the legacy dashboard (/admin/reports/*, /admin/ranks). */
const reportItems: AdminNavItem[] = [
  {
    id: 'reportStatistics',
    labelKey: 'reportStatistics',
    href: '/office/admin/reports/statistics',
    icon: ChartPie,
  },
  {
    id: 'reportTravelers',
    labelKey: 'reportTravelers',
    href: '/office/admin/reports/travelers?traveled=no',
    icon: Plane,
  },
  {
    id: 'reportRanks',
    labelKey: 'reportRanks',
    href: '/office/admin/reports/ranks',
    icon: Award,
  },
  {
    id: 'reportPackages',
    labelKey: 'reportPackages',
    href: '/office/admin/reports/packages',
    icon: PackageCheck,
  },
  {
    id: 'reportUpgrades',
    labelKey: 'reportUpgrades',
    href: '/office/admin/reports/upgrades',
    icon: CircleArrowUp,
  },
  {
    id: 'reportInvite',
    labelKey: 'reportInvite',
    href: '/office/admin/reports/invite-bonuses',
    icon: UserPlus,
  },
  {
    id: 'reportCashback',
    labelKey: 'reportCashback',
    href: '/office/admin/reports/cashback-bonuses',
    icon: Coins,
  },
  {
    id: 'reportStep',
    labelKey: 'reportStep',
    href: '/office/admin/reports/step-bonuses',
    icon: Footprints,
  },
];

const settings: AdminNavItem = {
  id: 'settings',
  labelKey: 'settings',
  href: '/office/settings',
  icon: Settings,
};

const shopItems: AdminNavItem[] = [
  {
    id: 'products',
    labelKey: 'products',
    href: '/office/admin/products',
    icon: Package,
  },
  {
    id: 'categories',
    labelKey: 'categories',
    href: '/office/admin/categories',
    icon: LayoutGrid,
  },
  {
    id: 'programs',
    labelKey: 'programs',
    href: '/office/admin/packages',
    icon: Layers,
  },
  {
    id: 'orders',
    labelKey: 'orders',
    href: '/office/admin/orders',
    icon: FileText,
  },
];

/** MITI learning module: content, access and Telegram broadcasts. */
const mitiItems: AdminNavItem[] = [
  {
    id: 'mitiLearning',
    labelKey: 'mitiLearning',
    href: '/office/admin/miti/learning',
    icon: GraduationCap,
  },
  {
    id: 'mitiMedia',
    labelKey: 'mitiMedia',
    href: '/office/admin/miti/media',
    icon: Clapperboard,
  },
  {
    id: 'mitiMaterials',
    labelKey: 'mitiMaterials',
    href: '/office/admin/miti/materials',
    icon: FolderOpen,
  },
  {
    id: 'mitiFirstSteps',
    labelKey: 'mitiFirstSteps',
    href: '/office/admin/miti/first-steps',
    icon: ListOrdered,
  },
  {
    id: 'mitiNews',
    labelKey: 'mitiNews',
    href: '/office/admin/miti/news',
    icon: Newspaper,
  },
  {
    id: 'mitiEvents',
    labelKey: 'mitiEvents',
    href: '/office/admin/miti/events',
    icon: CalendarDays,
  },
  {
    id: 'mitiAccess',
    labelKey: 'mitiAccess',
    href: '/office/admin/miti/users',
    icon: ShieldCheck,
  },
  {
    id: 'mitiBroadcasts',
    labelKey: 'mitiBroadcasts',
    href: '/office/admin/miti/broadcasts',
    icon: Megaphone,
  },
];

const systemItems: AdminNavItem[] = [
  {
    id: 'geography',
    labelKey: 'geography',
    href: '/office/admin/geography',
    icon: MapPin,
  },
  {
    id: 'bonuses',
    labelKey: 'bonuses',
    href: '/office/admin/bonuses',
    icon: BarChart3,
  },
  {
    id: 'paymentRates',
    labelKey: 'paymentRates',
    href: '/office/admin/settings/payments',
    icon: Banknote,
  },
  {
    id: 'maintenance',
    labelKey: 'maintenance',
    href: '/office/admin/settings/maintenance',
    icon: Wrench,
  },
  settings,
];

function linkItems(role: UserRole, locale: string): AdminNavItem[] {
  const toSite: AdminNavItem = {
    id: 'toSite',
    labelKey: 'toSite',
    href: `/${locale}`,
    icon: Globe,
  };

  // Administrators have no partner office to go back to.
  return role === 'admin'
    ? [toSite]
    : [
        toSite,
        {
          id: 'toOffice',
          labelKey: 'toOffice',
          href: '/office',
          icon: UserRound,
        },
      ];
}

/**
 * Admin navigation by role. Administrators get every section; the other
 * staff roles keep their previous set (users, upcoming finance, settings).
 */
export function adminNavigation(
  role: UserRole,
  locale: string,
): AdminNavSection[] {
  const links = {
    id: 'links',
    labelKey: 'links',
    items: linkItems(role, locale),
  };

  if (role === 'admin') {
    return [
      {
        id: 'management',
        labelKey: 'management',
        items: [home, users, gifts, finance],
      },
      { id: 'reports', labelKey: 'reports', items: reportItems },
      { id: 'shop', labelKey: 'shop', items: shopItems },
      { id: 'miti', labelKey: 'miti', items: mitiItems },
      { id: 'system', labelKey: 'system', items: systemItems },
      links,
    ];
  }

  // Managers administer gifts and MITI, as in the legacy dashboard.
  if (role === 'manager') {
    return [
      { id: 'management', labelKey: 'management', items: [gifts] },
      { id: 'miti', labelKey: 'miti', items: mitiItems },
      { id: 'system', labelKey: 'system', items: [settings] },
      links,
    ];
  }

  return [
    {
      id: 'management',
      labelKey: 'management',
      items: [users, finance],
    },
    { id: 'system', labelKey: 'system', items: [settings] },
    links,
  ];
}

export function isAdminNavItemActive(
  item: AdminNavItem,
  pathname: string,
): boolean {
  if (item.id === 'toSite' || item.id === 'toOffice') {
    return false;
  }

  const href = item.href.split('?')[0];

  // Every admin page lives under the start page.
  if (item.id === 'home') {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
