import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import {
  GIFTS_PER_PAGE,
  type GiftUsersResponse,
} from '@/features/admin/gifts/types';
import GiftsIndex from '@/views/admin/gifts/index';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () => privateMetadata('admin.gifts.title');

export default async function Page({ searchParams }: Props) {
  const search = await searchParams;
  const query = forwardQuery({ ...search, limit: String(GIFTS_PER_PAGE) }, [
    'q',
    'is_gift',
    'status',
    'status_date_from',
    'status_date_to',
    'limit',
    'page',
  ]);
  const data = await serverRead<GiftUsersResponse>(`/admin/gift/users${query}`);

  return <GiftsIndex {...data} />;
}
