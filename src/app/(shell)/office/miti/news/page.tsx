import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { NewsItem, Paginated } from '@/features/miti/types';
import { MitiNewsList } from '@/views/office/miti/news-events';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const generateMetadata = () => privateMetadata('miti.news.title');

export default async function Page({ searchParams }: Props) {
  const { news } = await serverRead<{ news: Paginated<NewsItem> }>(`/miti/news${forwardQuery(await searchParams, ['page'])}`);

  return <MitiNewsList news={news} />;
}
