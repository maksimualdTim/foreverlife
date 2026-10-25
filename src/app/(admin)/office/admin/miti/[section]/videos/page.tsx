import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { Paginated } from '@/features/miti/types';
import type { AdminVideoCategory } from '@/views/admin/miti/categories';
import MitiVideosAdmin, { type AdminVideo } from '@/views/admin/miti/videos';

import { languageOf, type SearchParams, sectionOf, single } from '../../lib';

type Props = { params: Promise<{ section: string }>; searchParams: SearchParams };

export const generateMetadata = async ({ params }: Props) =>
  privateMetadata(`miti.admin.${sectionOf((await params).section)}.videosTitle`);

export default async function Page({ params, searchParams }: Props) {
  const section = sectionOf((await params).section);
  const search = await searchParams;
  const [{ videos }, { categories }] = await Promise.all([
    serverRead<{ videos: Paginated<AdminVideo> }>(
      `/admin/miti/${section}/videos${forwardQuery(search, ['category_id', 'status', 'language', 'search', 'page'])}`,
    ),
    serverRead<{ categories: AdminVideoCategory[] }>(`/admin/miti/${section}/categories`),
  ]);

  return (
    <MitiVideosAdmin
      section={section}
      videos={videos}
      categories={categories}
      filters={{
        category_id: single(search.category_id),
        status: single(search.status),
        language: languageOf(search.language),
        search: single(search.search),
      }}
    />
  );
}
