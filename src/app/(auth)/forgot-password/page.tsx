import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import ResetPasswordPage, {
  type RecoveryState,
} from '@/views/auth/reset-password';

export const generateMetadata = () => privateMetadata('auth.recovery.title');

export default async function Page() {
  const state = await serverRead<RecoveryState>('/forgot-password');

  return <ResetPasswordPage {...state} />;
}
