import { homePath } from '@/lib/auth/home-path';
import { safeReturnPath } from '@/lib/auth/return-path';

/** What Laravel answers once an operation signed an account in (tokens stay in cookies). */
export type SignedInResult = {
  status: 'authenticated';
  user: { role: string };
  intent: {
    action: 'cart' | 'favorites';
    status: 'completed' | 'failed';
    url: string;
    error?: string;
  } | null;
};

/**
 * Where to go after signing in: the replayed purchase or favorite, the page
 * that asked for sign-in, or the account's home (admin panel or partner office). A full page load starts the
 * signed-in session with fresh server-rendered data.
 */
export function continueAfterSignIn(result: SignedInResult): void {
  if (result.intent !== null) {
    const notice =
      result.intent.status === 'failed' ? '?notice=intent-failed' : '';

    window.location.assign(`${result.intent.url}${notice}`);

    return;
  }

  const next = safeReturnPath(
    new URLSearchParams(window.location.search).get('next'),
  );

  window.location.assign(next ?? homePath(result.user.role));
}

/** The current ?next= value, carried through multi-step sign-in. */
export function nextQuery(): string {
  const next = safeReturnPath(
    new URLSearchParams(window.location.search).get('next'),
  );

  return next === null ? '' : `?next=${encodeURIComponent(next)}`;
}
