import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { NewsItem } from '@/features/miti/types';
import { MitiNewsItem } from '@/views/office/miti/news-events';

import { idOf } from '../../section';

type Props = { params: Promise<{ news: string }> };

export const generateMetadata = () => privateMetadata('miti.news.title');

export default async function Page({ params }: Props) {
  const { news } = await serverRead<{ news: NewsItem & { content: string } }>(`/miti/news/${idOf((await params).news)}`);

  return <MitiNewsItem news={news} />;
}
