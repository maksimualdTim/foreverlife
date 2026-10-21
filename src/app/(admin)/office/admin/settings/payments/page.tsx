import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import PaymentSettingsPage from '@/views/admin/settings/payments/index';

export const generateMetadata = () => privateMetadata('admin.payments.title');

export default async function Page() {
  const data = await serverRead<Parameters<typeof PaymentSettingsPage>[0]>(
    '/admin/settings/payments',
  );

  return <PaymentSettingsPage {...data} />;
}
