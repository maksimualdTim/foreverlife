import 'server-only';

import { cache } from 'react';

import type { SiteProduct } from '@/features/site/types';
import type { Locale } from '@/i18n/config';
import { serverRead } from '@/lib/api/server';
import { buildSeo, siteUrl } from '@/lib/seo';
import {
  articleCards,
  articles,
  pick,
  siteConfig,
  siteText,
  siteTrans,
  type SitePage,
} from '@/lib/site/content';

/**
 * Props of the public website pages (formerly WebsiteController). Texts and
 * media live in the frontend; product cards and programs come from Laravel.
 */

const editorial = siteConfig.editorial as Record<string, unknown>;
const media = siteConfig.media as Record<string, unknown>;
const community = siteConfig.community as unknown as Array<
  Array<Record<string, unknown>>
>;

const homePath = (locale: Locale) => `/${locale}`;
const pagePath = (page: string) => (locale: Locale) => `/${locale}/${page}`;
const businessPath = (locale: Locale) => `/${locale}/business`;
const articlePath = (slug: string) => (locale: Locale) =>
  `/${locale}/blog/${slug}`;

function only<T extends Record<string, unknown>>(
  source: T,
  keys: string[],
): Record<string, unknown> {
  return pick(source, keys as Array<keyof T>) as Record<string, unknown>;
}

function except(
  source: Record<string, unknown>,
  keys: string[],
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(source).filter(([key]) => !keys.includes(key)),
  );
}

export async function productCards(
  locale: Locale,
  slugs: string[],
): Promise<SiteProduct[]> {
  const query = slugs
    .map((slug) => `slugs[]=${encodeURIComponent(slug)}`)
    .join('&');
  const response = await serverRead<{ data: SiteProduct[] }>(
    `/website/products?${query}`,
    { locale },
  );

  return response.data;
}

function contacts(locale: Locale) {
  const text = siteText(locale);

  return {
    heading: text.nav.contacts,
    ...only(text.footer as Record<string, unknown>, [
      'headquarters',
      'dubai',
      'offices',
      'tashkent',
      'almaty',
    ]),
  };
}

function communityCover(index: number): Record<string, unknown> {
  const items = community[index] ?? [];
  const image = items.find((item) => !('video' in item));

  return image ?? { src: items[0]?.poster, width: 1200, height: 900 };
}

export const homeProps = cache(async function homeProps(locale: Locale) {
  const text = siteText(locale);
  const experience = text.experience as Record<string, unknown>;

  return {
    locale,
    seo: buildSeo(locale, homePath, text.home.title, text.home.description),
    content: {
      home: except(text.home as Record<string, unknown>, [
        'title',
        'description',
        'hero',
      ]),
      experience: only(experience, [
        'home_headline',
        'story',
        'home_manifesto',
        'all_products',
        'care_caption',
        'perfume_caption',
        'view_gallery',
        'founder_caption',
        'people',
        'partner_caption',
      ]),
      nav: only(text.nav, ['blog', 'contacts']),
      types: only(text.types, ['perfumery', 'cosmetics']),
      discover: text.discover,
      founders: text.founders,
      testimonials: text.testimonials,
      steps: text.steps,
      contacts: contacts(locale),
    },
    media: {
      hero: media.hero,
      ...only(editorial, [
        'perfume',
        'sunset',
        'partners',
        'step1',
        'step2',
        'step3',
        'step4',
        'step5',
      ]),
      ...only(media, ['founder1', 'founder2', 'founder3']),
    },
    products: await productCards(locale, [
      'airia',
      'by-guli',
      'forever-life-essence',
      'forever-life-sunset',
    ]),
    articles: articleCards(locale),
  };
});

export const sitePageProps = cache(async function sitePageProps(
  locale: Locale,
  page: SitePage,
) {
  const text = siteText(locale);
  const data = (
    text.pages as Record<
      string,
      Record<string, unknown> & {
        title: string;
        description: string;
        sections: Array<{ title: string; text: string }>;
        intro?: string;
      }
    >
  )[page];
  const breadcrumbs = [
    { label: data.title, url: siteUrl(`/${locale}/${page}`) },
  ];
  const image = (
    {
      about: editorial.ribbon,
      team: media.team,
      'self-care': editorial.skincare,
    } as Record<string, unknown>
  )[page] as { src: string } | undefined;
  const experience = text.experience as Record<string, unknown>;
  const base = {
    locale,
    seo: buildSeo(locale, pagePath(page), data.title, data.description, {
      image,
      breadcrumbs,
    }),
    breadcrumbs,
  };

  switch (page) {
    case 'about':
      return {
        ...base,
        content: {
          about: experience.about,
          who: data.sections[0].text,
          team: text.nav.team,
        },
        media: only(editorial, [
          'ribbon',
          'sphere',
          'life',
          'about1',
          'about2',
          'principle1',
          'principle2',
          'principle3',
        ]),
      };
    case 'team': {
      const labels = experience.community_labels as string[];

      return {
        ...base,
        content: {
          title: data.title,
          intro: data.intro,
          hero: experience.team,
        },
        sections: data.sections.map((section, index) => ({
          label: labels[index],
          title: section.title,
          text: section.text,
          media: community[index],
        })),
        media: { team: media.team },
      };
    }
    case 'parfume':
      return {
        ...base,
        content: {
          fragrance: experience.fragrance,
          seluz: data.sections[0].text,
          ...only(experience, [
            'details',
            'bestsellers',
            'all_products',
            'explore',
          ]),
        },
        media: {
          hero: media.hero,
          ...only(editorial, [
            'perfume',
            'seluz',
            'fragrance1',
            'fragrance2',
            'fragrance3',
          ]),
        },
        products: await productCards(locale, ['airia', 'by-guli', 'enigma']),
      };
    case 'self-care': {
      const certificates = editorial.certificates as Array<
        Record<string, unknown>
      >;

      return {
        ...base,
        content: {
          care: experience.care,
          ...only(experience, ['bestsellers', 'all_products', 'explore']),
        },
        certificates: certificates.map((certificate, index) => ({
          ...certificate,
          label: siteTrans(locale, 'certificate', { number: index + 1 }),
        })),
        media: only(editorial, ['skincare', 'factory']),
        products: await productCards(locale, [
          'forever-life-essence',
          'forever-life-renaissance-toner',
          'forever-life-sunset',
        ]),
      };
    }
    case 'blog':
      return {
        ...base,
        content: only(data, ['title', 'intro']),
        articles: articleCards(locale),
      };
    case 'contacts':
      return {
        ...base,
        content: {
          ...only(data, ['title', 'intro']),
          contacts: contacts(locale),
        },
      };
  }
});

export const businessProps = cache(async function businessProps(
  locale: Locale,
) {
  const text = siteText(locale);
  const business = text.business as Record<string, unknown> & {
    title: string;
    description: string;
  };
  const experience = text.experience as Record<string, unknown>;
  const about = experience.about as Record<string, unknown>;
  const labels = experience.community_labels as string[];
  const sections = (
    text.pages.team as { sections: Array<{ title: string; text: string }> }
  ).sections;
  const breadcrumbs = [
    { label: business.title, url: siteUrl(`/${locale}/business`) },
  ];
  const programs = await serverRead<{ data: unknown[] }>('/website/programs', {
    locale,
  });

  return {
    locale,
    seo: buildSeo(locale, businessPath, business.title, business.description, {
      image: editorial.partners as { src: string },
      breadcrumbs,
    }),
    breadcrumbs,
    content: {
      business: only(business, ['title', 'programs', 'opportunities']),
      intro: about.intro,
      about: only(about, [
        'company',
        'company_text',
        'advantages',
        'advantages_text',
        'values',
        'quote',
      ]),
      home: only(text.home as Record<string, unknown>, [
        'partners',
        'partners_text',
        'process',
        'process_text',
        'partners_stat',
        'regions_stat',
        'founded_stat',
      ]),
      experience: only(experience, ['partner_caption', 'view_gallery']),
      teamIntro: (text.pages.team as { intro: string }).intro,
      steps: text.steps,
      testimonials: text.testimonials,
      community: sections.map((section, index) => ({
        label: labels[index],
        title: section.title,
        text: section.text,
        image: communityCover(index),
      })),
    },
    media: only(editorial, [
      'partners',
      'step1',
      'step2',
      'step3',
      'step4',
      'step5',
      'about2',
    ]),
    programs: programs.data,
  };
});

export function articleProps(locale: Locale, slug: string) {
  const article = articles(locale).find((item) => item.slug === slug);

  if (article === undefined) {
    return null;
  }

  const url = siteUrl(`/${locale}/blog/${slug}`);
  const breadcrumbs = [
    { label: siteText(locale).nav.blog, url: siteUrl(`/${locale}/blog`) },
    { label: article.title, url },
  ];
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    datePublished: article.date,
    image: siteUrl(article.images[0].src),
    inLanguage: locale,
    mainEntityOfPage: url,
    author: { '@type': 'Organization', name: 'Forever Life' },
  };

  return {
    locale,
    seo: buildSeo(locale, articlePath(slug), article.title, article.excerpt, {
      image: article.images[0],
      breadcrumbs,
      schemas: [schema],
      type: 'article',
    }),
    breadcrumbs,
    article: {
      title: article.title,
      excerpt: article.excerpt,
      date: article.date,
      paragraphs: article.body
        .split('\n')
        .map((paragraph) => paragraph.trim())
        .filter((paragraph) => paragraph !== ''),
      images: article.images,
    },
  };
}

export function notFoundProps(locale: Locale) {
  const text = siteText(locale);

  return {
    locale,
    seo: buildSeo(
      locale,
      homePath,
      text.not_found,
      text.not_found_description,
      { noindex: true },
    ),
    content: {
      title: text.not_found,
      description: text.not_found_description,
      home: text.nav.home,
      catalog: (text.nav as Record<string, string>).catalog,
    },
  };
}
