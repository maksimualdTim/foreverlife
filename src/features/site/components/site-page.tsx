import type { ReactNode } from 'react';

import { Seo, type SeoData } from '@/components/seo';

/**
 * SEO head + page body. Full-bleed bands are 100vw wide; horizontal overflow
 * is clipped globally in app.css.
 */
export function SitePage({
  seo,
  children,
}: {
  seo: SeoData;
  children: ReactNode;
}) {
  return (
    <>
      <Seo seo={seo} />
      <div className="flex flex-col">{children}</div>
    </>
  );
}
