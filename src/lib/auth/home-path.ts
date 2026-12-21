import type { UserRole } from '@/features/office/types';

/** The admin panel's start page: administrators have no partner office. */
export const ADMIN_HOME = '/office/admin';

/**
 * Admin sections each role may open; the first one is where the role lands.
 * Laravel authorizes every request, this list only shapes the screens.
 */
const ADMIN_SECTIONS: Partial<Record<UserRole, readonly string[]>> = {
  admin: [ADMIN_HOME],
  manager: [
    `${ADMIN_HOME}/users`,
    `${ADMIN_HOME}/reports/ranks`,
    `${ADMIN_HOME}/gifts`,
    `${ADMIN_HOME}/miti`,
  ],
  storekeeper: [`${ADMIN_HOME}/orders`],
};

function adminSections(role: string | null | undefined): readonly string[] {
  return ADMIN_SECTIONS[role as UserRole] ?? [];
}

/** Whether the role may open an admin page (a path, with or without a query). */
export function canOpenAdmin(
  role: string | null | undefined,
  path: string,
): boolean {
  const pathname = path.split('?')[0];

  return adminSections(role).some(
    (section) => pathname === section || pathname.startsWith(`${section}/`),
  );
}

/** The role's start page in the admin panel; null for accounts without one. */
export function adminHome(role: string | null | undefined): string | null {
  return adminSections(role)[0] ?? null;
}

/** Where an account lands after signing in, or from the site's cabinet link. */
export function homePath(role: string | null | undefined): string {
  return adminHome(role) ?? '/office';
}
