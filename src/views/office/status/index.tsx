'use client';

import { StatusDashboard } from '@/features/status/components/status-dashboard';
import type { StatusOverview } from '@/features/status/types';

type Props = {
  status: StatusOverview;
};

export default function StatusPage({ status }: Props) {
  return (
    <>
      <StatusDashboard status={status} />
    </>
  );
}
