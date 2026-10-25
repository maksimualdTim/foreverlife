import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { Overview } from '@/features/miti/types';
import MitiHome from '@/views/office/miti/home';

export const generateMetadata = () => privateMetadata('miti.title');

export default async function Page() {
  const overview = await serverRead<Overview>('/miti/overview');

  return <MitiHome overview={overview} />;
}
