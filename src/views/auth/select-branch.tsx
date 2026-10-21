'use client';

import SelectBranch, {
  type Props,
} from '@/features/auth/components/select-branch';
import AuthLayout from '@/layouts/auth-layout';

export default function SelectBranchPage({ accounts }: Props) {
  return (
    <AuthLayout>
      <SelectBranch accounts={accounts} />
    </AuthLayout>
  );
}
