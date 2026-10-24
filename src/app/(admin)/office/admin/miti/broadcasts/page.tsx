import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { Paginated } from '@/features/miti/types';
import { type Broadcast, MitiBroadcastsAdmin } from '@/views/admin/miti/access';

import type { SearchParams } from '../lib';

export const generateMetadata = () => privateMetadata('miti.admin.broadcasts.title');

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const data = await serverRead<{ broadcasts: Paginated<Broadcast>; active_subscribers: number }>(
    `/admin/miti/broadcasts${forwardQuery(await searchParams, ['page'])}`,
  );

  return <MitiBroadcastsAdmin broadcasts={data.broadcasts} activeSubscribers={data.active_subscribers} />;
}
