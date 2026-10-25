import { rememberSignOut, telegramWebApp } from '@/features/telegram/web-app';
import { api } from '@/lib/api/client';

/** Ends the session (Laravel revokes the token family) and opens sign-in. */
export async function signOut(): Promise<void> {
  if (telegramWebApp() !== null) {
    rememberSignOut();
  }

  try {
    await api.post('auth/logout', undefined, { handleSessionErrors: false });
  } finally {
    window.location.assign('/login');
  }
}
