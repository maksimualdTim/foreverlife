import { getSession } from '@/lib/api/server';
import { notFoundProps } from '@/lib/site/pages';
import OfficeNotFound from '@/views/office/not-found';

/** The 404 boundary of the office and admin panel, rendered inside their shell. */
export default async function OfficeNotFoundBoundary() {
  const { locale } = await getSession();
  const props = notFoundProps(locale) as unknown as {
    seo: { title: string };
    content: Parameters<typeof OfficeNotFound>[0]['content'];
  };

  return (
    <>
      <title>{props.seo.title}</title>
      <OfficeNotFound locale={locale} content={props.content} />
    </>
  );
}
