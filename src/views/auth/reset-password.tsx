'use client';

import { useCallback, useState } from 'react';

import Link from '@/components/link';
import { useRouter } from 'next/navigation';
import { Building2, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { IconTile } from '@/components/ui/icon-tile';
import { AuthHeading } from '@/features/auth/components/auth-heading';
import { FormAlert } from '@/features/auth/components/form-field';
import { PasswordInput } from '@/features/auth/components/password-field';
import PhoneField from '@/features/auth/components/phone-field';
import { authLinkClass } from '@/features/auth/components/sign-in-form';
import TelegramVerificationStep from '@/features/auth/components/telegram-verification';
import type { TelegramVerification } from '@/features/auth/types';
import AuthLayout from '@/layouts/auth-layout';
import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import { useApiForm } from '@/lib/forms/use-api-form';

/** GET /api/v1/forgot-password: the recovery in progress in this browser. */
export type RecoveryState = {
  verification: TelegramVerification | null;
  branchSelection: { phone: string; markets: string[] } | null;
};

type StepProps = { onState: (state: RecoveryState) => void };

export default function ResetPasswordPage(initial: RecoveryState) {
  const { t } = useTranslation();
  const [state, setState] = useState(initial);
  const { verification, branchSelection } = state;
  const onState = useCallback((next: RecoveryState) => setState(next), []);

  return (
    <AuthLayout>
      {verification?.verified ? (
        <NewPasswordStep onState={onState} />
      ) : verification ? (
        <TelegramVerificationStep<RecoveryState>
          key={`${verification.id}:${verification.otpExpiresAt}`}
          verification={verification}
          statePath="forgot-password"
          verifyPath="forgot-password/verify"
          resendPath="forgot-password/resend"
          backPath="forgot-password"
          backMethod="delete"
          backLabel={t('auth.recovery.changePhone')}
          onState={onState}
          onVerified={(result) => onState(result as RecoveryState)}
        />
      ) : branchSelection ? (
        <BranchStep branchSelection={branchSelection} onState={onState} />
      ) : (
        <PhoneStep onState={onState} />
      )}
    </AuthLayout>
  );
}

function PhoneStep({ onState }: StepProps) {
  const { t } = useTranslation();
  const form = useApiForm({ phone: '' });

  return (
    <div className="w-full">
      <AuthHeading subtitle={t('auth.recovery.subtitle')}>
        {t('auth.recovery.title')}
      </AuthHeading>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void form.post<RecoveryState>('forgot-password', {
            onSuccess: onState,
          });
        }}
        className="flex flex-col gap-5"
        noValidate
      >
        <PhoneField
          value={form.data.phone}
          onChange={(phone) => form.setData('phone', phone)}
          error={form.errors.phone}
          isRequired
        />

        {(form.errors.code ?? form.errors.form) && (
          <FormAlert>{form.errors.code ?? form.errors.form}</FormAlert>
        )}

        <Button type="submit" size="lg" block disabled={form.processing}>
          {t('auth.recovery.send')}
        </Button>
      </form>

      <p className="mt-7 text-center text-[15px]">
        <Link href="/login" className={authLinkClass}>
          {t('auth.recovery.backToLogin')}
        </Link>
      </p>
    </div>
  );
}

function BranchStep({
  branchSelection,
  onState,
}: StepProps & {
  branchSelection: { phone: string; markets: string[] };
}) {
  const { t } = useTranslation();
  const [selectingBranch, setSelectingBranch] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);

  const select = (market: string) => {
    setSelectingBranch(true);
    setPageError(null);
    api
      .post<RecoveryState>('forgot-password/branch', { market })
      .then(onState)
      .catch((error: unknown) =>
        setPageError(
          isApiError(error)
            ? (Object.values(error.errors)[0] ?? error.message)
            : String(error),
        ),
      )
      .finally(() => setSelectingBranch(false));
  };

  return (
    <div className="w-full">
      <AuthHeading
        subtitle={t('auth.recovery.branchSubtitle', {
          phone: branchSelection.phone,
        })}
      >
        {t('auth.recovery.branchTitle')}
      </AuthHeading>

      <ul className="flex flex-col gap-3">
        {branchSelection.markets.map((market) => (
          <li key={market}>
            <button
              type="button"
              disabled={selectingBranch}
              onClick={() => select(market)}
              className="flex w-full items-center gap-4 rounded-card border border-line bg-white p-4 text-left shadow-card transition-colors hover:border-line-strong hover:bg-lavender-soft disabled:opacity-60 sm:p-5"
            >
              <IconTile icon={Building2} />
              <span className="min-w-0 flex-1 text-lg font-bold text-ink">
                {t(market === 'KZ' ? 'auth.markets.KZ' : 'auth.markets.UZ')}
              </span>
              <ChevronRight
                aria-hidden="true"
                size={22}
                strokeWidth={1.75}
                className="shrink-0 text-muted"
              />
            </button>
          </li>
        ))}
      </ul>

      {pageError && <FormAlert className="mt-5">{pageError}</FormAlert>}

      <Button
        variant="ghost"
        size="lg"
        block
        className="mt-5"
        disabled={selectingBranch}
        onClick={() => {
          void api.delete<RecoveryState>('forgot-password').then(onState);
        }}
      >
        {t('auth.recovery.changePhone')}
      </Button>
    </div>
  );
}

function NewPasswordStep({ onState }: StepProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const form = useApiForm({ password: '', password_confirmation: '' });

  return (
    <div className="w-full">
      <AuthHeading subtitle={t('auth.recovery.passwordHint')}>
        {t('auth.recovery.newPassword')}
      </AuthHeading>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void form.post('reset-password', {
            // The confirmation is shown by the sign-in page itself.
            onSuccess: () => router.replace('/login?notice=password-reset'),
          });
        }}
        className="flex flex-col gap-5"
        noValidate
      >
        <PasswordInput
          name="password"
          label={t('auth.register.password')}
          placeholder={t('auth.register.passwordPlaceholder')}
          minLength={8}
          maxLength={128}
          autoComplete="new-password"
          showPasswordLabel={t('auth.register.showPassword')}
          hidePasswordLabel={t('auth.register.hidePassword')}
          value={form.data.password}
          onChange={(event) => form.setData('password', event.target.value)}
          error={form.errors.password}
        />

        <PasswordInput
          name="password_confirmation"
          label={t('auth.register.confirmPassword')}
          placeholder={t('auth.register.confirmPasswordPlaceholder')}
          minLength={8}
          maxLength={128}
          autoComplete="new-password"
          showPasswordLabel={t('auth.register.showPassword')}
          hidePasswordLabel={t('auth.register.hidePassword')}
          value={form.data.password_confirmation}
          onChange={(event) =>
            form.setData('password_confirmation', event.target.value)
          }
          error={form.errors.password_confirmation}
        />

        {(form.errors.code ?? form.errors.form) && (
          <FormAlert>{form.errors.code ?? form.errors.form}</FormAlert>
        )}

        <Button type="submit" size="lg" block disabled={form.processing}>
          {t('auth.recovery.save')}
        </Button>

        <Button
          variant="ghost"
          size="lg"
          block
          disabled={form.processing}
          onClick={() => {
            void api.delete<RecoveryState>('forgot-password').then(onState);
          }}
        >
          {t('auth.recovery.startAgain')}
        </Button>
      </form>
    </div>
  );
}
