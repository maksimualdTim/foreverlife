'use client';

import { useMemo, useRef, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from '@/components/link';
import { useRouter } from 'next/navigation';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import {
  continueAfterSignIn,
  nextQuery,
  type SignedInResult,
} from '@/lib/auth/after-sign-in';

import { Button } from '@/components/ui/button';

import {
  createLoginSchema,
  type LoginFormValues,
} from '../schemas/signin.schema';

import { AuthHeading } from './auth-heading';
import { CheckboxField, FormAlert } from './form-field';
import PasswordField from './password-field';
import PhoneField from './phone-field';

type SubmitErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'ACCOUNT_NOT_ACTIVE'
  | 'ACCOUNT_BLOCKED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export const authLinkClass =
  'rounded-md font-bold text-primary underline-offset-4 hover:text-primary-hover hover:underline';

export default function SignInForm() {
  const { t } = useTranslation();
  const router = useRouter();
  const [processing, setProcessing] = useState(false);
  const isPhoneValidRef = useRef(false);
  const [submitError, setSubmitError] = useState<SubmitErrorCode | null>(null);

  const loginSchema = useMemo(
    () => createLoginSchema(() => isPhoneValidRef.current, t),
    [t],
  );

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: '',
      password: '',
      remember: false,
    },
  });

  const {
    control,
    handleSubmit,
    trigger,
    setError,
    formState: { errors },
  } = form;

  const onSubmit = (data: LoginFormValues) => {
    if (processing) {
      return;
    }

    setSubmitError(null);

    setProcessing(true);
    api
      .post<SignedInResult | { status: 'branch_selection_required' }>('login', {
        phone: data.phone,
        password: data.password,
        remember: data.remember,
      })
      .then((result) => {
        if (result.status === 'branch_selection_required') {
          router.push(`/login/branch${nextQuery()}`);
          setProcessing(false);

          return;
        }

        continueAfterSignIn(result);
      })
      .catch((error: unknown) => {
        setProcessing(false);

        if (!isApiError(error) || error.status === 0) {
          setSubmitError('NETWORK_ERROR');

          return;
        }

        const serverErrors = error.errors;
        const auth = serverErrors.auth;

        switch (auth) {
          case 'INVALID_CREDENTIALS':
          case 'ACCOUNT_NOT_ACTIVE':
          case 'ACCOUNT_BLOCKED':
            setSubmitError(auth);
            break;

          default:
            if (auth || Object.keys(serverErrors).length === 0) {
              setSubmitError('UNKNOWN_ERROR');
            }
        }

        if (typeof serverErrors.phone === 'string') {
          setError('phone', { type: 'server', message: serverErrors.phone });
        }

        if (typeof serverErrors.password === 'string') {
          setError('password', {
            type: 'server',
            message: serverErrors.password,
          });
        }
      });
  };

  const messages: Record<SubmitErrorCode, string> = {
    INVALID_CREDENTIALS: t('auth.login.errors.invalidCredentials'),
    ACCOUNT_NOT_ACTIVE: t('auth.login.errors.accountNotActive'),
    ACCOUNT_BLOCKED: t('auth.login.errors.accountBlocked'),
    NETWORK_ERROR: t('auth.login.errors.network'),
    UNKNOWN_ERROR: t('auth.login.errors.unknown'),
  };

  return (
    <div className="w-full">
      <AuthHeading subtitle={t('auth.login.subtitle')}>
        {t('auth.login.title')}
      </AuthHeading>

      <FormProvider {...form}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5"
          noValidate
        >
          {submitError && <FormAlert>{messages[submitError]}</FormAlert>}

          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <PhoneField
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                onValidityChange={(isValid) => {
                  isPhoneValidRef.current = isValid;

                  if (errors.phone) {
                    void trigger('phone');
                  }
                }}
                error={errors.phone?.message}
                isRequired
              />
            )}
          />

          <PasswordField<LoginFormValues>
            name="password"
            label={t('auth.login.password')}
            placeholder={t('auth.login.passwordPlaceholder')}
            autoComplete="current-password"
            showPasswordLabel={t('auth.login.showPassword')}
            hidePasswordLabel={t('auth.login.hidePassword')}
          />

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <Controller
              name="remember"
              control={control}
              render={({ field }) => (
                <CheckboxField
                  name={field.name}
                  checked={field.value}
                  onChange={(event) => field.onChange(event.target.checked)}
                  onBlur={field.onBlur}
                  label={t('auth.login.remember')}
                />
              )}
            />

            <Link
              href="/forgot-password"
              className={`${authLinkClass} inline-flex min-h-11 items-center text-[15px]`}
            >
              {t('auth.login.forgotPassword')}
            </Link>
          </div>

          <Button type="submit" size="lg" block disabled={processing}>
            {processing ? t('auth.login.submitting') : t('auth.login.submit')}
          </Button>
        </form>
      </FormProvider>

      <p className="mt-7 text-center text-[15px] text-muted">
        {t('auth.login.noAccount')}{' '}
        <Link href="/register" className={authLinkClass}>
          {t('auth.login.signup')}
        </Link>
      </p>
    </div>
  );
}
