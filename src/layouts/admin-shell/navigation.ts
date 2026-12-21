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
  Trophy,
  UserPlus,
  Users,
  Wallet,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

import type { UserRole } from '@/features/office/types';
import { ADMIN_HOME, canOpenAdmin } from '@/lib/auth/home-path';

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
  {
    id: 'reportPool',
    labelKey: 'reportPool',
    href: '/office/admin/reports/pool-bonuses',
    icon: Trophy,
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

/**
 * Admin navigation by role: every section the role may open. Links outside
 * the panel (account settings, the website) are there for everyone.
 */
export function adminNavigation(
  role: UserRole,
  locale: string,
): AdminNavSection[] {
  const toSite: AdminNavItem = {
    id: 'toSite',
    labelKey: 'toSite',
    href: `/${locale}`,
    icon: Globe,
  };
  const sections: AdminNavSection[] = [
    {
      id: 'management',
      labelKey: 'management',
      items: [home, users, gifts, finance],
    },
    { id: 'reports', labelKey: 'reports', items: reportItems },
    { id: 'shop', labelKey: 'shop', items: shopItems },
    { id: 'miti', labelKey: 'miti', items: mitiItems },
    { id: 'system', labelKey: 'system', items: systemItems },
    { id: 'links', labelKey: 'links', items: [toSite] },
  ];

  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        ({ href }) => !isAdminPath(href) || canOpenAdmin(role, href),
      ),
    }))
    .filter(({ items }) => items.length > 0);
}

function isAdminPath(href: string): boolean {
  return href === ADMIN_HOME || href.startsWith(`${ADMIN_HOME}/`);
}

export function isAdminNavItemActive(
  item: AdminNavItem,
  pathname: string,
): boolean {
  if (item.id === 'toSite') {
    return false;
  }

  const href = item.href.split('?')[0];

  // Every admin page lives under the start page.
  if (item.id === 'home') {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
