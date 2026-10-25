import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { MitiEvent, Paginated } from '@/features/miti/types';
import { MitiEvents } from '@/views/office/miti/news-events';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const generateMetadata = () => privateMetadata('miti.events.title');

export default async function Page({ searchParams }: Props) {
  const { events } = await serverRead<{ events: Paginated<MitiEvent> }>(`/miti/events${forwardQuery(await searchParams, ['page'])}`);

  return <MitiEvents events={events} />;
}
