'use client';

import { useMemo, useRef, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from '@/components/link';
import { ExternalLink } from 'lucide-react';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import type { RegistrationState } from '@/views/auth/register';

import { Button } from '@/components/ui/button';

import type { SponsorSearchItem } from '../api/sponsors';
import {
  createRegisterSchema,
  type RegisterFormValues,
  type RegisterSubmitValues,
} from '../schemas/register';
import type { RegistrationDraft } from '../types';

import { AuthHeading } from './auth-heading';
import { CheckboxField, TextField } from './form-field';
import PasswordField from './password-field';
import PhoneField from './phone-field';
import { authLinkClass } from './sign-in-form';
import SponsorField from './sponsor-field';

type Props = {
  draft?: RegistrationDraft;
  sponsor?: SponsorSearchItem | null;
  offer: {
    version: string;
    locale: string;
    url: string;
  };
};

const serverFields = {
  first_name: 'firstName',
  last_name: 'lastName',
  phone: 'phone',
  sponsor_id: 'sponsorId',
  password: 'password',
  password_confirmation: 'confirmPassword',
  agreement_accepted: 'agreementAccepted',
} as const;

export default function RegistrationForm({
  offer,
  draft = {},
  sponsor,
  onState,
}: Props & { onState: (state: RegistrationState) => void }) {
  const { t } = useTranslation();
  const [processing, setProcessing] = useState(false);
  const phoneValidRef = useRef(false);

  const schema = useMemo(
    () => createRegisterSchema(t, () => phoneValidRef.current),
    [t],
  );

  const form = useForm<RegisterFormValues, unknown, RegisterSubmitValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      sponsorId: draft.sponsor_id,
      firstName: draft.first_name ?? '',
      lastName: draft.last_name ?? '',
      phone: draft.phone ?? '',
      password: '',
      confirmPassword: '',
      agreementAccepted: draft.agreement_accepted ?? false,
    },
  });

  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = form;

  const submit = handleSubmit((values) => {
    if (processing || values.sponsorId === undefined) {
      return;
    }

    clearErrors();

    setProcessing(true);
    api
      .post<RegistrationState>('register', {
        first_name: values.firstName,
        last_name: values.lastName,
        phone: values.phone,
        sponsor_id: values.sponsorId,
        password: values.password,
        password_confirmation: values.confirmPassword,
        agreement_accepted: values.agreementAccepted,
      })
      .then(onState)
      .catch((error: unknown) => {
        if (!isApiError(error)) {
          return;
        }

        for (const [serverField, message] of Object.entries(error.errors)) {
          const field = serverFields[serverField as keyof typeof serverFields];

          if (!field) {
            continue;
          }

          setError(field, { type: 'server', message: String(message) });
        }
      })
      .finally(() => setProcessing(false));
  });

  return (
    <FormProvider {...form}>
      <div className="w-full">
        <AuthHeading subtitle={t('auth.register.subtitle')}>
          {t('auth.register.title')}
        </AuthHeading>

        <form className="flex flex-col gap-5" noValidate onSubmit={submit}>
          <Controller
            name="sponsorId"
            control={control}
            render={({ field }) => (
              <SponsorField
                inputRef={field.ref}
                value={field.value}
                initialSponsor={sponsor}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.sponsorId?.message}
                isRequired
              />
            )}
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <TextField
              {...register('firstName')}
              label={t('auth.register.firstName')}
              placeholder={t('auth.register.firstNamePlaceholder')}
              autoComplete="given-name"
              maxLength={50}
              required
              error={errors.firstName?.message}
            />

            <TextField
              {...register('lastName')}
              label={t('auth.register.lastName')}
              placeholder={t('auth.register.lastNamePlaceholder')}
              autoComplete="family-name"
              maxLength={50}
              required
              error={errors.lastName?.message}
            />
          </div>

          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <PhoneField
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                onValidityChange={(valid) => {
                  phoneValidRef.current = valid;
                }}
                label={t('auth.register.phone')}
                error={errors.phone?.message}
                isRequired
              />
            )}
          />

          <PasswordField<RegisterFormValues>
            name="password"
            label={t('auth.register.password')}
            placeholder={t('auth.register.passwordPlaceholder')}
            autoComplete="new-password"
            showPasswordLabel={t('auth.register.showPassword')}
            hidePasswordLabel={t('auth.register.hidePassword')}
          />

          <PasswordField<RegisterFormValues>
            name="confirmPassword"
            label={t('auth.register.confirmPassword')}
            placeholder={t('auth.register.confirmPasswordPlaceholder')}
            autoComplete="new-password"
            showPasswordLabel={t('auth.register.showPassword')}
            hidePasswordLabel={t('auth.register.hidePassword')}
          />

          <Controller
            name="agreementAccepted"
            control={control}
            render={({ field }) => (
              <CheckboxField
                name={field.name}
                checked={field.value}
                onChange={(event) => field.onChange(event.target.checked)}
                onBlur={field.onBlur}
                required
                error={errors.agreementAccepted?.message}
                label={
                  <>
                    {t('auth.register.offer.acceptPrefix')}{' '}
                    <a
                      href={offer.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={authLinkClass}
                    >
                      {t('auth.register.offer.link')}
                      <ExternalLink
                        aria-hidden="true"
                        className="ml-1 inline size-4 align-[-2px]"
                      />
                      <span className="sr-only">
                        {' '}
                        {t('auth.register.offer.newTab')}
                      </span>
                    </a>
                  </>
                }
              />
            )}
          />

          <Button type="submit" size="lg" block disabled={processing}>
            {t('auth.register.createAccount')}
          </Button>
        </form>

        <p className="mt-7 text-center text-[15px] text-muted">
          {t('auth.register.alreadyHaveAccount')}{' '}
          <Link href="/login" className={authLinkClass}>
            {t('auth.register.login')}
          </Link>
        </p>
      </div>
    </FormProvider>
  );
}
