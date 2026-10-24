import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { Paginated } from '@/features/miti/types';
import { MitiSubscribersAdmin, type Subscriber } from '@/views/admin/miti/access';

import { type SearchParams, single } from '../lib';

export const generateMetadata = () => privateMetadata('miti.admin.subscribers.title');

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const search = await searchParams;
  const data = await serverRead<{ subscribers: Paginated<Subscriber>; totals: { active: number; all: number } }>(
    `/admin/miti/subscribers${forwardQuery(search, ['search', 'active', 'page'])}`,
  );

  return <MitiSubscribersAdmin {...data} filters={{ search: single(search.search), active: single(search.active) }} />;
}
