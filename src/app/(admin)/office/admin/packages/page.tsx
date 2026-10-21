import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import Packages from '@/views/admin/packages/index';

export const generateMetadata = () =>
  privateMetadata('commerce.programsAdmin.title');

export default async function Page() {
  const data =
    await serverRead<Parameters<typeof Packages>[0]>('/admin/packages');

  return <Packages {...data} />;
}
