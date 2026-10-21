import { getSession } from '@/lib/api/server';
import { privateMetadata } from '@/lib/metadata';
import { localeParam } from '@/lib/site/locale-param';
import Intent from '@/views/shop/intent';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const FIELDS = [
  'type',
  'product_id',
  'package_id',
  'package_variant_id',
  'upgrade_rule_id',
  'entitlement_id',
  'quantity',
];

export const generateMetadata = () => privateMetadata('store.intent.title');

/**
 * Shared «add to cart» / «favorite» links. Laravel validates the action when
 * it is remembered or performed; the page only carries the query along.
 */
export default async function Page({ params, searchParams }: Props) {
  const [locale, search, session] = await Promise.all([
    localeParam(params),
    searchParams,
    getSession(),
  ]);
  const action = search.action === 'favorites' ? 'favorites' : 'cart';
  const intent = Object.fromEntries(
    FIELDS.map((field) => [
      field,
      typeof search[field] === 'string' ? (search[field] as string) : null,
    ]),
  );

  return (
    <Intent
      intent={{ ...intent, action }}
      guest={session.user === null}
      locale={locale}
    />
  );
}
