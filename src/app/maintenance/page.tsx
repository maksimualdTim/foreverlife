import { redirect } from 'next/navigation';

import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import MaintenancePage from '@/views/maintenance/index';

export const generateMetadata = () => privateMetadata('maintenance.title');

/** The notice shown while bonuses are settled; the office opens again after. */
export default async function Page() {
  const state = await serverRead<{ enabled: boolean; message: string | null }>(
    '/maintenance',
  );

  if (!state.enabled) {
    redirect('/office');
  }

  return <MaintenancePage message={state.message ?? ''} />;
}
