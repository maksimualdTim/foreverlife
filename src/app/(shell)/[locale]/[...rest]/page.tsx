import { notFound } from 'next/navigation';

/** Any other localized path is the website's 404 page. */
export default function Page(): never {
  notFound();
}
