import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import MaintenanceSettingsPage from '@/views/admin/settings/maintenance/index';

export const generateMetadata = () =>
  privateMetadata('admin.maintenance.title');

export default async function Page() {
  const data = await serverRead<Parameters<typeof MaintenanceSettingsPage>[0]>(
    '/admin/settings/maintenance',
  );

  return <MaintenanceSettingsPage {...data} />;
}
