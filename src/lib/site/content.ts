import 'server-only';

import config from '@/content/site-config.json';
import kk from '@/content/site-kk.json';
import ru from '@/content/site-ru.json';
import uz from '@/content/site-uz.json';
import type { Locale } from '@/i18n/config';
import { withMediaUrls } from '@/lib/site/media-url';

/**
 * Texts and media of the public website (formerly lang/{locale}/website.php
 * and config/website.php in Laravel). Catalogue data still comes from the API.
 */

export type SiteText = typeof ru;
export type SiteImage = {
  src: string;
  srcset?: string;
  width?: number;
  height?: number;
};

const texts: Record<Locale, SiteText> = {
  ru,
  uz: uz as SiteText,
  kk: kk as SiteText,
};

export const siteConfig = withMediaUrls(config);

export const SITE_PAGES = [
  'about',
  'team',
  'parfume',
  'self-care',
  'blog',
  'contacts',
] as const;
export type SitePage = (typeof SITE_PAGES)[number];

export function isSitePage(value: string): value is SitePage {
  return (SITE_PAGES as readonly string[]).includes(value);
}

export function siteText(locale: Locale): SiteText {
  return texts[locale];
}

/** Laravel-style lookup with `:name` replacements. */
export function siteTrans(
  locale: Locale,
  key: string,
  replace: Record<string, string | number> = {},
): string {
  const value = key
    .split('.')
    .reduce<unknown>(
      (node, part) =>
        node !== null && typeof node === 'object'
          ? (node as Record<string, unknown>)[part]
          : undefined,
      texts[locale],
    );
  let text = typeof value === 'string' ? value : key;

  for (const [name, replacement] of Object.entries(replace)) {
    text = text.replaceAll(`:${name}`, String(replacement));
  }

  return text;
}

export function pick<T extends Record<string, unknown>, K extends keyof T>(
  source: T,
  keys: K[],
): Pick<T, K> {
  return Object.fromEntries(
    keys.filter((key) => key in source).map((key) => [key, source[key]]),
  ) as Pick<T, K>;
}

export type ArticleData = {
  slug: string;
  id: number;
  date: string;
  images: SiteImage[];
  title: string;
  excerpt: string;
  body: string;
};

/** Articles newest first, as WebsiteContent::articles returned them. */
export function articles(locale: Locale): ArticleData[] {
  const translations = texts[locale].articles as Record<
    string,
    { title: string; excerpt: string; body: string }
  >;

  return Object.entries(
    siteConfig.articles as Record<
      string,
      { id: number; date: string; images: SiteImage[] }
    >,
  )
    .map(([slug, article]) => ({
      ...article,
      ...translations[String(article.id)],
      slug,
    }))
    .reverse();
}

export function articleCards(locale: Locale) {
  return articles(locale).map((article) => ({
    slug: article.slug,
    url: `/${locale}/blog/${article.slug}`,
    title: article.title,
    excerpt: article.excerpt,
    date: article.date,
    image: article.images[0],
  }));
}
