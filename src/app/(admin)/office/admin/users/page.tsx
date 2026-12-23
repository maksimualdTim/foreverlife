import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import UsersIndex from '@/views/admin/users/index';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = () => privateMetadata('admin.users.title');

export default async function Page({ searchParams }: Props) {
  const query = forwardQuery(await searchParams, [
    'search',
    'rank',
    'ban',
    'market',
    'activity',
    'program',
    'expires_from',
    'expires_to',
    'sort',
    'direction',
    'page',
  ]);
  const data = await serverRead<Parameters<typeof UsersIndex>[0]>(
    `/admin/users${query}`,
  );

  return <UsersIndex {...data} />;
}
