import { redirect } from 'next/navigation';

import { getSession } from '@/lib/api/server';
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
    redirect('/office');
  }

  return (
    <LoginPage
      notice={typeof query.notice === 'string' ? query.notice : null}
    />
  );
}
