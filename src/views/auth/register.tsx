'use client';

import { useCallback, useState } from 'react';

import { useTranslation } from 'react-i18next';

import type { SponsorSearchItem } from '@/features/auth/api/sponsors';
import RegistrationForm from '@/features/auth/components/registration-form';
import TelegramVerificationStep from '@/features/auth/components/telegram-verification';
import type {
  RegistrationDraft,
  TelegramVerification,
} from '@/features/auth/types';
import AuthLayout from '@/layouts/auth-layout';
import {
  continueAfterSignIn,
  type SignedInResult,
} from '@/lib/auth/after-sign-in';

/** GET /api/v1/register: the pending registration of this browser. */
export type RegistrationState = {
  verification: TelegramVerification | null;
  draft: RegistrationDraft;
  sponsor: SponsorSearchItem | null;
  offer: { version: string; locale: string; url: string };
};

export default function RegisterPage(initial: RegistrationState) {
  const { t } = useTranslation();
  const [state, setState] = useState(initial);
  const { verification, draft, sponsor, offer } = state;
  const onState = useCallback((next: RegistrationState) => setState(next), []);

  return (
    <AuthLayout>
      {verification ? (
        <TelegramVerificationStep<RegistrationState>
          key={`${verification.id}:${verification.otpExpiresAt}`}
          verification={verification}
          statePath="register"
          verifyPath="register/verify"
          resendPath="register/resend"
          backPath="register/edit"
          backLabel={t('auth.otp.editRegistration')}
          onState={onState}
          onVerified={(result) => continueAfterSignIn(result as SignedInResult)}
        />
      ) : (
        <RegistrationForm
          key={JSON.stringify(draft)}
          offer={offer}
          draft={draft}
          sponsor={sponsor}
          onState={onState}
        />
      )}
    </AuthLayout>
  );
}
