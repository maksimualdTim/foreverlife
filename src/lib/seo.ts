import 'server-only';

import type { Metadata } from 'next';

import type { SeoData } from '@/components/seo';
import { locales, type Locale } from '@/i18n/config';
import { pageTitle } from '@/lib/i18n/server';
import { siteConfig, siteTrans } from '@/lib/site/content';

/** Absolute URL on the public website origin. */
export function siteUrl(path = '/'): string {
  const origin = (
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  ).replace(/\/+$/, '');

  if (/^https?:\/\//.test(path)) {
    return path;
  }

  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

type Crumb = { label: string; url: string };

/**
 * SEO data of a public page (formerly WebsiteContent::seo): canonical URL,
 * language alternates, Open Graph image and the Organization/Breadcrumb
 * JSON-LD shared by every page.
 */
export function buildSeo(
  locale: Locale,
  path: (locale: Locale) => string,
  title: string,
  description: string,
  options: {
    image?: { src: string } | null;
    noindex?: boolean;
    breadcrumbs?: Crumb[];
    schemas?: Array<Record<string, unknown>>;
    type?: SeoData['type'];
  } = {},
): SeoData {
  const alternates = Object.fromEntries(
    locales.map((language) => [language, siteUrl(path(language))]),
  );
  const jsonLd: Array<Record<string, unknown>> = [organization()];

  if (options.breadcrumbs && options.breadcrumbs.length > 0) {
    jsonLd.push(breadcrumbList(locale, options.breadcrumbs));
  }

  return {
    title: pageTitle(title),
    description: description
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/gu, ' ')
      .trim()
      .slice(0, 180),
    canonical: alternates[locale],
    alternates,
    image: siteUrl((options.image ?? siteConfig.media.hero).src),
    noindex: options.noindex ?? false,
    type: options.type ?? 'website',
    jsonLd: [...jsonLd, ...(options.schemas ?? [])],
  };
}

function organization(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Forever Life',
    legalName: 'Forever Life FZ-LLC',
    url: siteUrl(`/${siteConfig.default_locale}`),
    logo: siteUrl(siteConfig.media.logo.src),
    email: 'foreverlifepro@gmail.com',
    telephone: '+998200085528',
    sameAs: ['https://t.me/foreveradmin'],
  };
}

function breadcrumbList(
  locale: Locale,
  crumbs: Crumb[],
): Record<string, unknown> {
  const items = [
    { label: siteTrans(locale, 'nav.home'), url: siteUrl(`/${locale}`) },
    ...crumbs,
  ];

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.label,
      item: siteUrl(crumb.url),
    })),
  };
}

/** Schema.org BreadcrumbList from [label, url] pairs (ShopCatalog::breadcrumbs). */
export function shopBreadcrumbs(
  trail: Array<[string, string]>,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, url], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: siteUrl(url),
    })),
  };
}

const ogLocales: Record<string, string> = {
  ru: 'ru_RU',
  uz: 'uz_UZ',
  kk: 'kk_KZ',
};

/** Next.js metadata for SEO data. */
export function seoMetadata(seo: SeoData, locale: Locale): Metadata {
  const languages: Record<string, string> = seo.noindex
    ? {}
    : { ...seo.alternates };

  if (!seo.noindex && seo.alternates.ru) {
    languages['x-default'] = seo.alternates.ru;
  }

  return {
    title: { absolute: seo.title },
    description: seo.description,
    robots: seo.noindex
      ? 'noindex, follow'
      : 'index, follow, max-image-preview:large',
    alternates: { canonical: seo.canonical, languages },
    openGraph: {
      ...(seo.type === 'product' ? {} : { type: seo.type ?? 'website' }),
      siteName: 'Forever Life',
      title: seo.title,
      description: seo.description,
      url: seo.canonical,
      images: [seo.image],
      locale: ogLocales[locale] ?? 'ru_RU',
      alternateLocale: Object.entries(ogLocales)
        .filter(([language]) => language !== locale)
        .map(([, code]) => code),
    } as Metadata['openGraph'],
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
      images: [seo.image],
    },
  };
}
