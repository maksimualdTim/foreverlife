import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import TreePage from '@/views/office/tree/index';

export const generateMetadata = () => privateMetadata('office.tree.title');

export default async function Page() {
  const { placed } = await serverRead<{ placed: boolean }>('/tree');

  return <TreePage placed={placed} />;
}
