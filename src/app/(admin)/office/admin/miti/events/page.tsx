import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { Paginated } from '@/features/miti/types';
import { type AdminEvent, MitiEventsAdmin } from '@/views/admin/miti/news-events';

import { languageOf, type SearchParams } from '../lib';

export const generateMetadata = () => privateMetadata('miti.admin.events.title');

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const search = await searchParams;
  const { events } = await serverRead<{ events: Paginated<AdminEvent> }>(`/admin/miti/events${forwardQuery(search, ['language', 'page'])}`);

  return <MitiEventsAdmin events={events} language={languageOf(search.language)} />;
}
