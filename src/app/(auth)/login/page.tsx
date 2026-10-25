import { redirect } from 'next/navigation';

import { getSession } from '@/lib/api/server';
import { homePath } from '@/lib/auth/home-path';
import { privateMetadata } from '@/lib/metadata';
import LoginPage from '@/views/auth/login';

export const generateMetadata = () => privateMetadata('auth.login.title');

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
    <LoginPage
      notice={typeof query.notice === 'string' ? query.notice : null}
      telegram={query.telegram === 'link'}
    />
  );
}
