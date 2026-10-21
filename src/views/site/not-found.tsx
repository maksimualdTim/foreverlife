'use client';

import { buttonClass } from '@/components/ui/button';
import { SiteHero } from '@/features/site/components/site-hero';
import { SitePage } from '@/features/site/components/site-page';
import { localized } from '@/features/site/paths';
import type { SitePageProps } from '@/features/site/types';
import { darkGhostButtonClass } from '@/features/site/typography';
import { ShellLink } from '@/layouts/app-shell/shell-link';

type NotFoundProps = SitePageProps<{
  content: {
    title: string;
    description: string;
    home: string;
    catalog: string;
  };
}>;

export default function NotFound(props: NotFoundProps) {
  const { seo, locale, content } = props;

  return (
    <SitePage seo={seo}>
      <SiteHero
        kicker="404"
        title={content.title}
        intro={content.description}
        actions={
          <>
            <ShellLink
              href={localized(locale)}
              className={buttonClass({ size: 'lg' })}
            >
              {content.home}
            </ShellLink>
            <ShellLink
              href={localized(locale, '/catalog')}
              className={darkGhostButtonClass}
            >
              {content.catalog}
            </ShellLink>
          </>
        }
      />
    </SitePage>
  );
}
