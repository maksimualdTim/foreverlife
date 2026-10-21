import { ShellLink } from '@/layouts/app-shell/shell-link';

import { formatDate, toPath } from '../paths';
import type { SiteArticle } from '../types';
import { SiteImage } from './site-image';

/** News teaser: photograph, date, title, excerpt — no frame. */
export function ArticleCard({
  article,
  headingLevel: Heading = 'h3',
}: {
  article: SiteArticle;
  headingLevel?: 'h2' | 'h3';
}) {
  return (
    <article className="group relative flex h-full flex-col gap-5">
      <div className="aspect-[16/10] overflow-hidden rounded-[1.75rem] bg-lavender-soft">
        <SiteImage
          media={article.image}
          alt=""
          sizes="(min-width: 1024px) 560px, (min-width: 768px) 50vw, 100vw"
          className="size-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.02]"
        />
      </div>
      <div className="flex flex-col gap-3">
        <time
          dateTime={article.date}
          className="text-sm leading-5 font-medium text-muted"
        >
          {formatDate(article.date)}
        </time>
        <Heading className="text-[1.375rem] leading-7 font-bold lg:text-[1.625rem] lg:leading-8">
          <ShellLink
            href={toPath(article.url)}
            className="rounded-sm after:absolute after:inset-0 after:content-[''] group-hover:text-primary"
          >
            {article.title}
          </ShellLink>
        </Heading>
        <p className="max-w-[60ch] text-default-600">{article.excerpt}</p>
      </div>
    </article>
  );
}

export function ArticleGrid({
  articles,
  headingLevel,
}: {
  articles: SiteArticle[];
  headingLevel?: 'h2' | 'h3';
}) {
  return (
    <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2">
      {articles.map((article) => (
        <li key={article.slug}>
          <ArticleCard article={article} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
