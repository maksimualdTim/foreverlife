import { redirect } from 'next/navigation';

import type { Props } from '@/features/auth/components/select-branch';
import { ApiError } from '@/lib/api/errors';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import SelectBranchPage from '@/views/auth/select-branch';

export const generateMetadata = () => privateMetadata('auth.branch.title');

export default async function Page() {
  // The accounts were found by the phone Telegram verified a moment ago (workflow session).
  const state = await serverRead<Props>('/login/branch', {
    passThrough: [422],
  }).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 422) {
      redirect('/login');
    }

    throw error;
  });

  return <SelectBranchPage accounts={state.accounts} />;
}
