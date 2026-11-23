import { redirect } from 'next/navigation';

/**
 * Accounts sign in with Telegram and have no password to recover. The
 * recovery screen (views/auth/reset-password) is kept with the password
 * sign-in Laravel can switch back on.
 */
export default function Page() {
  redirect('/login');
}
