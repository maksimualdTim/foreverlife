'use client';

import { useRouter } from 'next/navigation';
import { CircleAlert, CircleCheck, LockKeyhole } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useApiForm } from '@/lib/forms/use-api-form';

import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { AdminPageHeader, Panel } from '@/features/admin/components/panel';
import {
  FormAlert,
  SwitchField,
  TextareaField,
} from '@/features/auth/components/form-field';

type Settings = {
  enabled: boolean;
  message: string;
};

type Props = {
  settings: Settings;
};

export default function MaintenanceSettingsPage({ settings }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const form = useApiForm<Settings>(settings);
  const enabled = form.data.enabled;

  return (
    <>
      <AdminPageHeader
        title={t('admin.maintenance.title')}
        description={t('admin.maintenance.subtitle')}
      />

      <div className="max-w-3xl">
        <div
          role="status"
          aria-live="polite"
          className={cn(
            'mb-5 flex items-start gap-3 rounded-card border p-4 sm:p-5',
            enabled
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900',
          )}
        >
          {enabled ? (
            <CircleAlert
              aria-hidden="true"
              size={22}
              strokeWidth={1.75}
              className="mt-0.5 shrink-0"
            />
          ) : (
            <CircleCheck
              aria-hidden="true"
              size={22}
              strokeWidth={1.75}
              className="mt-0.5 shrink-0"
            />
          )}
          <div>
            <p className="text-[17px] font-bold">
              {enabled
                ? t('admin.maintenance.statusOn')
                : t('admin.maintenance.statusOff')}
            </p>
            <p className="mt-1 text-[15px] leading-6">
              {enabled
                ? t('admin.maintenance.accessBlocked')
                : t('admin.maintenance.accessAvailable')}
            </p>
          </div>
        </div>

        <Panel as="section" aria-label={t('admin.maintenance.title')}>
          <form
            className="flex flex-col gap-6"
            onSubmit={(event) => {
              event.preventDefault();
              void form.patch('admin/settings/maintenance', {
                onSuccess: () => router.refresh(),
              });
            }}
          >
            <SwitchField
              label={t('admin.maintenance.enabledLabel')}
              description={t('admin.maintenance.enabledDescription')}
              checked={form.data.enabled}
              onChange={(event) =>
                form.setData('enabled', event.target.checked)
              }
            />

            <TextareaField
              label={t('admin.maintenance.messageLabel')}
              hint={t('admin.maintenance.messageHelp')}
              rows={5}
              maxLength={2000}
              value={form.data.message}
              onChange={(event) => {
                form.setData('message', event.target.value);
                form.clearErrors('message');
              }}
              error={form.errors.message}
            />

            <div className="flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              {form.recentlySuccessful ? (
                <FormAlert tone="success" className="sm:flex-1">
                  {t('admin.maintenance.saved')}
                </FormAlert>
              ) : (
                <p className="flex items-center gap-2 text-sm leading-5 text-muted">
                  <LockKeyhole
                    aria-hidden="true"
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0"
                  />
                  {t('admin.maintenance.adminBypass')}
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full shrink-0 sm:w-auto"
                disabled={form.processing}
              >
                {form.processing
                  ? t('admin.common.saving')
                  : t('admin.maintenance.save')}
              </Button>
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
