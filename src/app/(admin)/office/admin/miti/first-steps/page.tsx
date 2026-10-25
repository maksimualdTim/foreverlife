import { forwardQuery } from '@/lib/api/query';
import { serverRead } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import MitiFirstStepsAdmin, { type AdminFirstStep } from '@/views/admin/miti/first-steps';

import { languageOf, type SearchParams } from '../lib';

export const generateMetadata = () => privateMetadata('miti.admin.firstSteps.title');

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const search = await searchParams;
  const { steps } = await serverRead<{ steps: AdminFirstStep[] }>(`/admin/miti/first-steps${forwardQuery(search, ['language'])}`);

  return <MitiFirstStepsAdmin steps={steps} language={languageOf(search.language)} />;
}
