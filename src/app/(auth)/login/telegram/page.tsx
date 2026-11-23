import { redirect } from 'next/navigation';

import { getSession } from '@/lib/api/server';
import { homePath } from '@/lib/auth/home-path';
import { privateMetadata } from '@/lib/metadata';
import TelegramCallbackPage from '@/views/auth/telegram-callback';

export const generateMetadata = () => privateMetadata('auth.login.title');

/** Telegram Login's redirect URI (registered in @BotFather → Login Widget). */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [session, query] = await Promise.all([getSession(), searchParams]);

  if (session.user !== null) {
    redirect(homePath(session.user.role));
  }

  return (
    <TelegramCallbackPage
      code={typeof query.code === 'string' ? query.code : null}
      state={typeof query.state === 'string' ? query.state : null}
      cancelled={query.error !== undefined}
    />
  );
}
