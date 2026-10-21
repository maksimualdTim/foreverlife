'use client';

import { useTranslation } from 'react-i18next';

import { PageTitle } from '@/components/ui/typography';
import { PersonalPartnersTable } from '@/features/personal-partners/components/personal-partners-table';

export default function PartnersPage() {
  const { t } = useTranslation();

  return (
    <>
      <PageTitle subtitle={t('office.partners.description')}>
        {t('office.partners.title')}
      </PageTitle>

      <PersonalPartnersTable />
    </>
  );
}
