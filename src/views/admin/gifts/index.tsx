'use client';

import { useTranslation } from 'react-i18next';

import { AdminPageHeader } from '@/features/admin/components/panel';
import GiftsTable from '@/features/admin/gifts/components/gifts-table';
import {
  GIFTS_PER_PAGE,
  type GiftUsersResponse,
} from '@/features/admin/gifts/types';
import { formatOfficeNumber } from '@/i18n/number';

export default function GiftsIndex({ items, total }: GiftUsersResponse) {
  const { t } = useTranslation();

  return (
    <>
      <AdminPageHeader
        title={t('admin.gifts.title')}
        description={t('admin.gifts.description', {
          total: formatOfficeNumber(total),
        })}
      />

      <GiftsTable items={items} total={total} perPage={GIFTS_PER_PAGE} />
    </>
  );
}
