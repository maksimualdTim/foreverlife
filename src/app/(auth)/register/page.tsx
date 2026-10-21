import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import RegisterPage, { type RegistrationState } from '@/views/auth/register';

export const generateMetadata = () => privateMetadata('auth.register.title');

export default async function Page() {
  const state = await serverRead<RegistrationState>('/register');

  return <RegisterPage {...state} />;
}
