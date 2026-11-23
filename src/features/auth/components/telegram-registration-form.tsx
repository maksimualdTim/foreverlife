'use client';

import { useMemo, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from '@/components/link';
import { ExternalLink } from 'lucide-react';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import {
  continueAfterSignIn,
  type SignedInResult,
} from '@/lib/auth/after-sign-in';

import { Button } from '@/components/ui/button';

import {
  createTelegramRegisterSchema,
  type TelegramRegisterFormValues,
  type TelegramRegisterSubmitValues,
} from '../schemas/telegram-register';
import type { TelegramRegistrationState } from '../telegram-login';

import { AuthHeading } from './auth-heading';
import { CheckboxField, FormAlert, TextField } from './form-field';
import { authLinkClass } from './sign-in-form';
import SponsorField from './sponsor-field';

const serverFields = {
  first_name: 'firstName',
  last_name: 'lastName',
  sponsor_id: 'sponsorId',
  agreement_accepted: 'agreementAccepted',
} as const;

/**
 * The registration a first Telegram sign-in leads to: referral partner, the
 * public offer and the name. The phone number was verified by Telegram.
 */
export default function TelegramRegistrationForm({
  phone,
  telegramUsername,
  draft,
  offer,
}: TelegramRegistrationState) {
  const { t } = useTranslation();
  const [processing, setProcessing] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const schema = useMemo(() => createTelegramRegisterSchema(t), [t]);

  const form = useForm<
    TelegramRegisterFormValues,
    unknown,
    TelegramRegisterSubmitValues
  >({
    resolver: zodResolver(schema),
    defaultValues: {
      sponsorId: undefined,
      firstName: draft.first_name,
      lastName: draft.last_name,
      agreementAccepted: false,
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
    setFormError(null);
    setProcessing(true);

    api
      .post<SignedInResult>('auth/telegram-login/registration', {
        first_name: values.firstName,
        last_name: values.lastName,
        sponsor_id: values.sponsorId,
        agreement_accepted: values.agreementAccepted,
      })
      .then((result) => continueAfterSignIn(result))
      .catch((error: unknown) => {
        setProcessing(false);

        if (!isApiError(error) || error.status === 0) {
          setFormError(t('auth.login.errors.network'));

          return;
        }

        for (const [serverField, message] of Object.entries(error.errors)) {
          const field = serverFields[serverField as keyof typeof serverFields];

          if (field) {
            setError(field, { type: 'server', message });
          } else {
            // The Telegram sign-in expired: the alert links back to sign-in.
            setFormError(message);
          }
        }
      });
  });

  return (
    <FormProvider {...form}>
      <div className="w-full">
        <AuthHeading subtitle={t('auth.telegramRegister.subtitle')}>
          {t('auth.register.title')}
        </AuthHeading>

        <form className="flex flex-col gap-5" noValidate onSubmit={submit}>
          {formError && (
            <FormAlert>
              {formError}{' '}
              <Link href="/login" className={authLinkClass}>
                {t('auth.telegramRegister.signInAgain')}
              </Link>
            </FormAlert>
          )}

          <TextField
            label={t('auth.register.phone')}
            value={phone}
            readOnly
            hint={
              telegramUsername
                ? t('auth.telegramRegister.phoneHintUsername', {
                    username: telegramUsername,
                  })
                : t('auth.telegramRegister.phoneHint')
            }
          />

          <Controller
            name="sponsorId"
            control={control}
            render={({ field }) => (
              <SponsorField
                inputRef={field.ref}
                value={field.value}
                initialSponsor={null}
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
      </div>
    </FormProvider>
  );
}
