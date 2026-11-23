'use client';

import { useState } from 'react';

import { Languages, LoaderCircle, LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';

import { IconTile } from '@/components/ui/icon-tile';
import { PageTitle } from '@/components/ui/typography';
import { Panel } from '@/features/office/components/panel';
import { LanguageSwitch } from '@/layouts/app-shell/language-switch';
import { signOut } from '@/lib/auth/sign-out';

export default function SettingsPage() {
  const { t } = useTranslation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    void signOut().finally(() => setIsLoggingOut(false));
  };

  return (
    <>
      <PageTitle subtitle={t('office.settings.description')}>
        {t('office.settings.title')}
      </PageTitle>

      {/* Accounts sign in with Telegram: there is no password to change. */}
      <div className="grid max-w-2xl items-start gap-4 lg:gap-6">
        <Panel
          as="section"
          padding="none"
          aria-labelledby="account-settings-title"
          className="order-first lg:order-none"
        >
          <h2
            id="account-settings-title"
            className="px-5 pt-5 text-xl font-bold text-ink sm:px-6 sm:text-2xl"
          >
            {t('cabinet.settings.account')}
          </h2>

          <ul className="mt-2 divide-y divide-line">
            <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-6">
              <IconTile icon={Languages} />
              <div className="min-w-0 flex-1 basis-44">
                <p className="text-[17px] font-bold text-ink">
                  {t('common.language')}
                </p>
                <p className="text-sm text-muted">
                  {t('cabinet.settings.languageDescription')}
                </p>
              </div>
              <LanguageSwitch />
            </li>

            <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-6">
              <IconTile icon={LogOut} />
              <div className="min-w-0 flex-1 basis-44">
                <p className="text-[17px] font-bold text-ink">
                  {t('shell.signOut')}
                </p>
                <p className="text-sm text-muted">
                  {t('cabinet.settings.logoutDescription')}
                </p>
              </div>
              <Button
                variant="secondary"
                onClick={logout}
                disabled={isLoggingOut}
                aria-busy={isLoggingOut}
              >
                {isLoggingOut && (
                  <LoaderCircle
                    aria-hidden="true"
                    size={18}
                    className="shrink-0 animate-spin"
                  />
                )}
                {isLoggingOut ? t('shell.signingOut') : t('shell.signOut')}
              </Button>
            </li>
          </ul>
        </Panel>
      </div>
    </>
  );
}
