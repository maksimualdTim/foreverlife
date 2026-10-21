import { getSession } from '@/lib/api/server';
import { notFoundProps } from '@/lib/site/pages';
import NotFound from '@/views/site/not-found';

/** The site 404 page for not-found boundaries already inside a shell layout. */
export default async function LocalizedNotFound() {
  const { locale } = await getSession();
  const props = notFoundProps(locale);

  return (
    <>
      <title>{props.seo.title}</title>
      <NotFound {...(props as unknown as Parameters<typeof NotFound>[0])} />
    </>
  );
}
