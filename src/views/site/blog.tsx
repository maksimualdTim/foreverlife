'use client';

import { ArticleGrid } from '@/features/site/components/article-card';
import { SiteHero } from '@/features/site/components/site-hero';
import { SitePage } from '@/features/site/components/site-page';
import type { SiteArticle, SitePageProps } from '@/features/site/types';

type BlogProps = SitePageProps<{
  content: { title: string; intro: string };
  articles: SiteArticle[];
}>;

export default function Blog(props: BlogProps) {
  const { seo, breadcrumbs, content, articles } = props;

  return (
    <SitePage seo={seo}>
      <SiteHero
        breadcrumbs={breadcrumbs}
        title={content.title}
        intro={content.intro}
      />
      <section className="py-16 lg:py-28">
        <ArticleGrid articles={articles} headingLevel="h2" />
      </section>
    </SitePage>
  );
}
