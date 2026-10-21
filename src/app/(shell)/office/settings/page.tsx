import { requireOffice } from '@/lib/api/office';
import { privateMetadata } from '@/lib/metadata';
import SettingsPage from '@/views/office/settings/index';

export const generateMetadata = () => privateMetadata('office.settings.title');

export default async function Page() {
  await requireOffice();

  return <SettingsPage />;
}
