'use client';

import { useTranslation } from 'react-i18next';

import { SiteHero } from '@/features/site/components/site-hero';
import { SiteImage } from '@/features/site/components/site-image';
import { SitePage } from '@/features/site/components/site-page';
import { formatDate } from '@/features/site/paths';
import type { Media, SitePageProps } from '@/features/site/types';

type ArticleProps = SitePageProps<{
  article: {
    title: string;
    excerpt: string;
    date: string;
    paragraphs: string[];
    images: Media[];
  };
}>;

export default function Article(props: ArticleProps) {
  const { t } = useTranslation();
  const { seo, breadcrumbs, article } = props;

  return (
    <SitePage seo={seo}>
      <SiteHero
        compact
        breadcrumbs={breadcrumbs}
        kicker={<time dateTime={article.date}>{formatDate(article.date)}</time>}
        title={article.title}
        intro={article.excerpt}
      />
      <article className="mx-auto flex w-full max-w-3xl flex-col gap-12 py-16 lg:py-24">
        <div className="flex flex-col gap-5 text-lg leading-[1.875rem] text-default-800">
          {article.paragraphs.map((paragraph, index) => (
            <p key={index} className="max-w-[65ch]">
              {paragraph}
            </p>
          ))}
        </div>
        {article.images.map((image, index) => (
          <SiteImage
            key={image.src}
            media={image}
            alt={`${article.title}, ${t('site.image', { number: index + 1 })}`}
            sizes="(min-width: 800px) 768px, 100vw"
            className="h-auto w-full rounded-[1.75rem]"
          />
        ))}
      </article>
    </SitePage>
  );
}
