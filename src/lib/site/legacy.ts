import config from '@/content/site-config.json';

/**
 * Permanent redirects of the former WordPress URLs (config/website.php
 * `redirects` in Laravel): /{path} and /{locale}/{path}.
 */

type Mapping = { route: string; parameters: Record<string, string> | [] };

const redirects = config.redirects as unknown as Record<string, Mapping>;

/** Paths that are real pages under a language prefix. */
const LOCALIZED_PAGES = new Set([
  'about',
  'team',
  'parfume',
  'self-care',
  'blog',
  'contacts',
  'cart',
  'checkout',
  'favorites',
]);

function target(
  mapping: Mapping,
  locale: string,
  search: URLSearchParams,
): string {
  const parameters = Array.isArray(mapping.parameters)
    ? {}
    : mapping.parameters;

  switch (mapping.route) {
    case 'website.product':
      return `/${locale}/products/${parameters.slug}`;
    case 'website.article':
      return `/${locale}/blog/${parameters.slug}`;
    case 'website.page':
      return `/${locale}/${parameters.page}`;
    case 'store.cart':
      return `/${locale}/cart`;
    case 'store.checkout':
      return `/${locale}/checkout`;
    case 'login':
      return '/login';
    default: {
      const query = new URLSearchParams();

      for (const key of ['q', 'type', 'page']) {
        const value = search.get(key);
        if (value !== null && value !== '') query.set(key, value);
      }

      const productType = search.get('product_type');
      if (
        !query.has('type') &&
        (productType === 'perfumery' || productType === 'cosmetics')
      ) {
        query.set('type', productType);
      }

      const rest = query.toString();

      return `/${locale}/catalog${rest === '' ? '' : `?${rest}`}`;
    }
  }
}

/** The new location of a former URL, or null. */
export function legacyRedirect(
  pathname: string,
  search: URLSearchParams,
): string | null {
  let path: string;

  try {
    path = decodeURIComponent(pathname).replace(/^\/+|\/+$/g, '');
  } catch {
    return null;
  }

  const prefixed = /^(uz|ru|kk)\/(.+)$/.exec(path);

  if (prefixed !== null) {
    const [, locale, rest] = prefixed;
    const mapping = redirects[rest];

    return mapping !== undefined && !LOCALIZED_PAGES.has(rest)
      ? target(mapping, locale, search)
      : null;
  }

  const mapping = redirects[path];

  return mapping !== undefined && path !== 'shop'
    ? target(mapping, config.default_locale, search)
    : null;
}
