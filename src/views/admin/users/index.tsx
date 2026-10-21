'use client';

import { useTranslation } from 'react-i18next';

import { AdminPageHeader } from '@/features/admin/components/panel';
import UsersTable from '@/features/admin/users/components/users-table';
import type {
  AdminUser,
  Pagination,
  UsersFilters,
} from '@/features/admin/users/types';
import { formatOfficeNumber } from '@/i18n/number';

type Props = {
  users: Pagination<AdminUser>;
  filters: UsersFilters;
};

export default function UsersIndex({ users, filters }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <AdminPageHeader
        title={t('admin.users.title')}
        description={t('admin.users.total', {
          total: formatOfficeNumber(users.total),
        })}
      />

      <UsersTable users={users} filters={filters} />
    </>
  );
}
