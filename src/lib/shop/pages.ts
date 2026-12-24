import 'server-only';

import { cache } from 'react';
import { notFound } from 'next/navigation';

import shopSeo from '@/content/shop-seo.json';
import type {
  CategoryTileData,
  CursorPage,
  ProductCardData,
  ProductDetailsData,
  ProgramData,
  PurchaseTerms,
  VariantCardData,
  VariantDetailsData,
} from '@/features/shop/types';
import type { Locale } from '@/i18n/config';
import { serverRead } from '@/lib/api/server';
import { buildSeo, shopBreadcrumbs, siteUrl } from '@/lib/seo';
import { siteText } from '@/lib/site/content';

/**
 * Data and SEO of the public shop pages (formerly Shop\CatalogController and
 * Shop\ProgramController). Prices, stock and eligibility come from Laravel.
 */

type Search = Record<string, string | string[] | undefined>;

const CURRENCIES = { UZ: 'UZS', KZ: 'KZT' } as const;

function message(
  locale: Locale,
  key: keyof (typeof shopSeo)['ru'],
  replace: Record<string, string | number> = {},
): string {
  let text: string = shopSeo[locale][key];

  for (const [name, value] of Object.entries(replace)) {
    text = text.replaceAll(`:${name}`, String(value));
  }

  return text;
}

export function searchQuery(search: Search): string {
  const query = search.q ?? '';

  if (typeof query !== 'string' || [...query].length > 120) {
    notFound();
  }

  return query.trim();
}

/** Query parameters other than the search and the cursor make a page noindex. */
export function hasForeignParameters(search: Search): boolean {
  return Object.keys(search).some((key) => key !== 'q' && key !== 'cursor');
}

const catalogPath = (locale: Locale) => `/${locale}/catalog`;

export const catalogIndex = cache(async (locale: Locale) =>
  serverRead<{ programs: ProgramData[]; categories: CategoryTileData[] }>(
    '/catalog',
    { locale },
  ),
);

export function catalogSeo(locale: Locale, search: Search) {
  const title = message(locale, 'shopTitle');
  const seo = buildSeo(
    locale,
    catalogPath,
    title,
    message(locale, 'shopDescription'),
    {
      noindex: hasForeignParameters(search),
    },
  );

  return {
    ...seo,
    jsonLd: [...(seo.jsonLd ?? []), shopBreadcrumbs([[title, seo.canonical]])],
  };
}

export type Listing = {
  category: { slug: string; name: string; url: string } | null;
  query: string;
  products: CursorPage<ProductCardData> & { next_cursor?: string | null };
};

export const listing = cache(
  async (
    locale: Locale,
    category: string | null,
    query: string,
    cursor: string | null,
  ) => {
    const params = new URLSearchParams();

    if (category !== null) params.set('category', category);
    if (query !== '') params.set('q', query);
    if (cursor !== null) params.set('cursor', cursor);

    return serverRead<Listing>(`/catalog/products?${params}`, { locale });
  },
);

export function listingSeo(locale: Locale, data: Listing, search: Search) {
  const shopTitle = message(locale, 'shopTitle');
  const catalogUrl = siteUrl(catalogPath(locale));

  if (data.category === null) {
    const title = message(locale, 'searchTitle', { query: data.query });
    const seo = buildSeo(
      locale,
      catalogPath,
      title,
      message(locale, 'shopDescription'),
      { noindex: true },
    );

    return {
      ...seo,
      jsonLd: [
        ...(seo.jsonLd ?? []),
        shopBreadcrumbs([
          [shopTitle, catalogUrl],
          [title, seo.canonical],
        ]),
      ],
    };
  }

  const { slug, name } = data.category;
  const descriptions = siteText(locale).category_descriptions as Record<
    string,
    string
  >;
  const description =
    descriptions[slug] ?? message(locale, 'categoryDescription', { name });
  const seo = buildSeo(
    locale,
    (language) => `/${language}/catalog/${slug}`,
    name,
    description,
    {
      noindex:
        data.query !== '' ||
        search.cursor !== undefined ||
        hasForeignParameters(search),
    },
  );

  return {
    ...seo,
    jsonLd: [
      ...(seo.jsonLd ?? []),
      shopBreadcrumbs([
        [shopTitle, catalogUrl],
        [name, seo.canonical],
      ]),
    ],
  };
}

export const productPage = cache(async (locale: Locale, slug: string) =>
  serverRead<{
    product: ProductDetailsData;
    related: ProductCardData[];
    region: { code: 'UZ' | 'KZ' };
  }>(`/catalog/products/${encodeURIComponent(slug)}`, { locale }),
);

export function productSeo(
  locale: Locale,
  slug: string,
  data: Awaited<ReturnType<typeof productPage>>,
  search: Search,
) {
  const details = data.product;
  const seo = buildSeo(
    locale,
    (language) => `/${language}/products/${slug}`,
    details.name + (details.subtitle === '' ? '' : ` · ${details.subtitle}`),
    `${details.name}: ${details.description}`,
    {
      image: details.images[0] ?? null,
      noindex: Object.keys(search).length > 0,
      type: 'product',
    },
  );
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: details.name,
    description: details.description.replace(/<[^>]*>/g, '').trim(),
    image: details.images.map((image) => siteUrl(image.src)),
    brand: { '@type': 'Brand', name: 'Forever Life' },
    category: details.category.name,
    url: seo.canonical,
  };

  if (details.sku !== '') {
    schema.sku = details.sku;
  }

  if (details.price !== null) {
    schema.offers = {
      '@type': 'Offer',
      price: details.price,
      priceCurrency: CURRENCIES[data.region.code],
      availability: `https://schema.org/${details.inStock ? 'InStock' : 'OutOfStock'}`,
      url: seo.canonical,
    };
  }

  return {
    ...seo,
    jsonLd: [
      ...(seo.jsonLd ?? []),
      schema,
      shopBreadcrumbs([
        [message(locale, 'shopTitle'), siteUrl(catalogPath(locale))],
        [details.category.name, siteUrl(details.category.url)],
        [details.name, seo.canonical],
      ]),
    ],
  };
}

type ProgramPage = {
  program: ProgramData;
  variants: VariantCardData[];
  upgradeUrl: string | null;
  upgradePackage: string | null;
};

export const programPage = cache(async (locale: Locale, code: string) =>
  serverRead<ProgramPage>(`/catalog/programs/${code}`, { locale }),
);

export function programSeo(
  locale: Locale,
  code: string,
  data: ProgramPage,
  search: Search,
) {
  const { program } = data;
  const title = message(locale, 'programTitle', { name: program.label });
  const seo = buildSeo(
    locale,
    (language) => `/${language}/programs/${code}`,
    title,
    program.description ||
      message(locale, 'programDescription', {
        name: program.label,
        points: Number(program.points),
        months: program.months,
      }),
    {
      image: data.variants[0]?.image ?? null,
      noindex: Object.keys(search).length > 0,
    },
  );

  return {
    ...seo,
    jsonLd: [
      ...(seo.jsonLd ?? []),
      shopBreadcrumbs([
        [message(locale, 'shopTitle'), siteUrl(catalogPath(locale))],
        [title, seo.canonical],
      ]),
    ],
  };
}

type VariantPage = {
  program: ProgramData;
  variant: VariantDetailsData;
  canPurchase: boolean;
  region: { code: 'UZ' | 'KZ' };
} & PurchaseTerms;

export const variantPage = cache(
  async (locale: Locale, code: string, variant: string) => {
    if (!/^\d+$/.test(variant)) {
      notFound();
    }

    return serverRead<VariantPage>(
      `/catalog/programs/${code}/variants/${variant}`,
      { locale },
    );
  },
);

export function variantSeo(
  locale: Locale,
  code: string,
  data: VariantPage,
  search: Search,
) {
  const { program, variant } = data;
  const seo = buildSeo(
    locale,
    (language) => `/${language}/programs/${code}/${variant.id}`,
    `${variant.name} · ${program.label}`,
    variant.description ||
      variant.contents.map((content) => content.name).join(', '),
    {
      image: variant.image,
      noindex: Object.keys(search).length > 0,
      type: 'product',
    },
  );
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${variant.name} · ${program.label}`,
    url: seo.canonical,
    brand: { '@type': 'Brand', name: 'Forever Life' },
    image: variant.image === null ? [] : [siteUrl(variant.image.src)],
  };

  if (variant.price !== null) {
    schema.offers = {
      '@type': 'Offer',
      price: variant.price,
      priceCurrency: CURRENCIES[data.region.code],
      availability: `https://schema.org/${variant.available ? 'InStock' : 'OutOfStock'}`,
      url: seo.canonical,
    };
  }

  return {
    ...seo,
    jsonLd: [
      ...(seo.jsonLd ?? []),
      schema,
      shopBreadcrumbs([
        [message(locale, 'shopTitle'), siteUrl(catalogPath(locale))],
        [
          message(locale, 'programTitle', { name: program.label }),
          siteUrl(program.url),
        ],
        [variant.name, seo.canonical],
      ]),
    ],
  };
}
