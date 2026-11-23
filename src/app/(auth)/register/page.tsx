import { redirect } from 'next/navigation';

import type { TelegramRegistrationState } from '@/features/auth/telegram-login';
import { ApiError } from '@/lib/api/errors';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import TelegramRegisterPage from '@/views/auth/telegram-register';

export const generateMetadata = () => privateMetadata('auth.register.title');

/**
 * Registration happens after a first Telegram sign-in (the phone number comes
 * from Telegram); without one, registering starts with signing in. The
 * phone + code registration form (views/auth/register) is kept for a future
 * WhatsApp verification of KZ numbers.
 */
export default async function Page() {
  const state = await serverRead<TelegramRegistrationState>(
    '/auth/telegram-login/registration',
    { passThrough: [404] },
  ).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) {
      redirect('/login');
    }

    throw error;
  });

  return <TelegramRegisterPage {...state} />;
}
