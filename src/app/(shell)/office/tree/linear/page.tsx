import { privateMetadata } from '@/lib/metadata';
import LinearTreePage from '@/views/office/tree/linear';

export const generateMetadata = () =>
  privateMetadata('office.linearTree.title');

export default function Page() {
  return <LinearTreePage />;
}
