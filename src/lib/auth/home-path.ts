/** The admin panel's start page: administrators have no partner office. */
export const ADMIN_HOME = '/office/admin/users';

/** Where an account lands after signing in, or from the site's cabinet link. */
export function homePath(role: string | null | undefined): string {
  return role === 'admin' ? ADMIN_HOME : '/office';
}
