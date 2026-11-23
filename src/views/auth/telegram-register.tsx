'use client';

import TelegramRegistrationForm from '@/features/auth/components/telegram-registration-form';
import type { TelegramRegistrationState } from '@/features/auth/telegram-login';
import AuthLayout from '@/layouts/auth-layout';

export default function TelegramRegisterPage(state: TelegramRegistrationState) {
  return (
    <AuthLayout>
      <TelegramRegistrationForm {...state} />
    </AuthLayout>
  );
}
