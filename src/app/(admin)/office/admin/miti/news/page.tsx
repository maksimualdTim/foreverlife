import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { Paginated } from '@/features/miti/types';
import { type AdminNews, MitiNewsAdmin } from '@/views/admin/miti/news-events';

import { languageOf, type SearchParams } from '../lib';

export const generateMetadata = () => privateMetadata('miti.admin.news.title');

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const search = await searchParams;
  const { news } = await serverRead<{ news: Paginated<AdminNews> }>(`/admin/miti/news${forwardQuery(search, ['language', 'page'])}`);

  return <MitiNewsAdmin news={news} language={languageOf(search.language)} />;
}
