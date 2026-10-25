import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { Paginated } from '@/features/miti/types';
import { type MitiAccessUser, MitiUsersAdmin } from '@/views/admin/miti/access';

import { type SearchParams, single } from '../lib';

export const generateMetadata = () => privateMetadata('miti.admin.users.title');

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const search = await searchParams;
  const { users } = await serverRead<{ users: Paginated<MitiAccessUser> }>(
    `/admin/miti/users${forwardQuery(search, ['search', 'override', 'telegram', 'page'])}`,
  );

  return (
    <MitiUsersAdmin
      users={users}
      filters={{ search: single(search.search), override: single(search.override), telegram: single(search.telegram) }}
    />
  );
}
