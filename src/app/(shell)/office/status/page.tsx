import type { StatusOverview } from '@/features/status/types';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import StatusPage from '@/views/office/status/index';

export const generateMetadata = () => privateMetadata('office.status.title');

export default async function Page() {
  const { status } = await serverRead<{ status: StatusOverview }>('/status');

  return <StatusPage status={status} />;
}
