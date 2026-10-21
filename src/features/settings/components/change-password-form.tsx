import { useMemo, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  CheckCircle2,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
} from 'lucide-react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';

import { IconTile } from '@/components/ui/icon-tile';
import PasswordField from '@/features/auth/components/password-field';
import { Panel } from '@/features/office/components/panel';

import { ChangePasswordError, changePassword } from '../api/change-password';

import {
  createChangePasswordSchema,
  type ChangePasswordFormValues,
} from '../schemas/change-password.schema';

export function ChangePasswordForm() {
  const { t } = useTranslation('translation', {
    keyPrefix: 'office.settings.password',
  });

  const { t: translate } = useTranslation();

  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [requestError, setRequestError] = useState<string | null>(null);

  const schema = useMemo(
    () => createChangePasswordSchema((key) => translate(key)),
    [translate],
  );

  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(schema),

    mode: 'onChange',

    defaultValues: {
      currentPassword: '',

      newPassword: '',

      passwordConfirmation: '',
    },
  });

  const {
    formState: { isSubmitting, isValid },
  } = form;

  const onSubmit = async (values: ChangePasswordFormValues) => {
    setRequestError(null);

    setSuccessMessage(null);

    try {
      await changePassword({
        current_password: values.currentPassword,

        new_password: values.newPassword,

        password_confirmation: values.passwordConfirmation,
      });

      form.reset();

      setSuccessMessage(t('success'));
    } catch (error) {
      setRequestError(getChangePasswordErrorMessage(error, (key) => t(key)));
    }
  };

  return (
    <Panel
      as="section"
      padding="none"
      aria-labelledby="change-password-title"
      className="overflow-hidden"
    >
      <div className="flex items-start gap-4 border-b border-line px-5 py-5 sm:px-6">
        <IconTile icon={KeyRound} />

        <div>
          <h2
            id="change-password-title"
            className="text-xl font-bold text-ink sm:text-2xl"
          >
            {t('title')}
          </h2>

          <p className="mt-1 text-[15px] leading-6 text-muted">
            {t('description')}
          </p>
        </div>
      </div>

      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="px-5 py-6 sm:px-6">
            <div className="grid max-w-xl grid-cols-1 gap-5">
              <PasswordField<ChangePasswordFormValues>
                name="currentPassword"
                label={t('current')}
                placeholder={t('currentPlaceholder')}
                autoComplete="current-password"
                showPasswordLabel={t('showPassword')}
                hidePasswordLabel={t('hidePassword')}
              />

              <PasswordField<ChangePasswordFormValues>
                name="newPassword"
                label={t('new')}
                placeholder={t('newPlaceholder')}
                autoComplete="new-password"
                showPasswordLabel={t('showPassword')}
                hidePasswordLabel={t('hidePassword')}
                minLength={8}
                maxLength={128}
              />

              <PasswordField<ChangePasswordFormValues>
                name="passwordConfirmation"
                label={t('repeat')}
                placeholder={t('repeatPlaceholder')}
                autoComplete="new-password"
                showPasswordLabel={t('showPassword')}
                hidePasswordLabel={t('hidePassword')}
                minLength={8}
                maxLength={128}
              />
            </div>

            {requestError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-3 rounded-control bg-red-50 px-4 py-3 text-[15px] text-red-700"
              >
                <LockKeyhole
                  size={18}
                  strokeWidth={1.8}
                  className="mt-0.5 shrink-0"
                />

                <span>{requestError}</span>
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-control bg-emerald-50 px-4 py-3 text-[15px] text-emerald-800"
              >
                <CheckCircle2
                  size={18}
                  strokeWidth={1.8}
                  className="mt-0.5 shrink-0"
                />

                <span>{successMessage}</span>
              </div>
            )}
          </div>

          <div className="flex justify-end border-t border-line px-5 py-4 sm:px-6">
            <Button
              type="submit"
              disabled={!isValid || isSubmitting}
              aria-busy={isSubmitting}
              className="w-full sm:w-auto sm:min-w-[12rem]"
            >
              {isSubmitting && (
                <LoaderCircle
                  aria-hidden="true"
                  size={18}
                  className="shrink-0 animate-spin"
                />
              )}

              {isSubmitting ? t('saving') : t('change')}
            </Button>
          </div>
        </form>
      </FormProvider>
    </Panel>
  );
}

type Translate = (key: string) => string;

function getChangePasswordErrorMessage(error: unknown, t: Translate): string {
  if (error instanceof ChangePasswordError) {
    switch (error.code) {
      case 'INVALID_CURRENT_PASSWORD':
        return t('errors.invalidCurrent');

      case 'PASSWORD_TOO_WEAK':
        return t('errors.tooWeak');

      case 'PASSWORD_SAME_AS_CURRENT':
        return t('errors.samePassword');

      case 'SESSION_EXPIRED':
        return t('errors.sessionExpired');

      case 'VALIDATION_ERROR':
        return error.message || t('errors.unknown');

      default:
        return t('errors.unknown');
    }
  }

  return t('errors.unknown');
}
