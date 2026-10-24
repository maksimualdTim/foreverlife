import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import type { FirstSteps } from '@/features/miti/types';
import MitiFirstSteps from '@/views/office/miti/first-steps';

export const generateMetadata = () => privateMetadata('miti.firstSteps.title');

export default async function Page() {
  const steps = await serverRead<FirstSteps>('/miti/first-steps');

  return <MitiFirstSteps steps={steps} />;
}
