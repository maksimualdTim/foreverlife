import { requireOffice } from '@/lib/api/office';
import { privateMetadata } from '@/lib/metadata';
import PartnersPage from '@/views/office/partners/index';

export const generateMetadata = () => privateMetadata('office.partners.title');

export default async function Page() {
  await requireOffice();

  return <PartnersPage />;
}
