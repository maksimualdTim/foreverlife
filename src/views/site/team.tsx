'use client';

import { cn } from '@/components/ui/cn';
import { Band } from '@/features/site/components/band';
import { MediaMosaic } from '@/features/site/components/media-mosaic';
import { SiteHero } from '@/features/site/components/site-hero';
import { SitePage } from '@/features/site/components/site-page';
import type { GalleryItem, Media, SitePageProps } from '@/features/site/types';
import { bodyClass, h2Class, sectionClass } from '@/features/site/typography';

type TeamProps = SitePageProps<{
  content: {
    title: string;
    intro: string;
    hero: { hero: [string, string]; intro: string; gallery_hint: string };
  };
  sections: Array<{
    label: string;
    title: string;
    text: string;
    media: GalleryItem[];
  }>;
  media: { team: Media };
}>;

function CommunitySection({
  section,
  index,
  hint,
}: {
  section: TeamProps['sections'][number];
  index: number;
  hint: string;
}) {
  const reverse = index % 2 === 1;

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <div
        className={cn(
          'flex flex-col gap-5 lg:col-span-4 lg:self-start',
          reverse && 'lg:order-2',
        )}
      >
        <p className="text-sm leading-5 font-medium text-primary">
          {section.label}
        </p>
        <h2 id={`community-${index}-title`} className={h2Class}>
          {section.title}
        </h2>
        <p className={`${bodyClass} text-default-600`}>{section.text}</p>
      </div>
      <div className="lg:col-span-8">
        <MediaMosaic
          label={section.label}
          items={section.media}
          caption={hint}
        />
      </div>
    </div>
  );
}

export default function Team(props: TeamProps) {
  const { seo, breadcrumbs, content, sections, media } = props;
  const hint = content.hero.gallery_hint;

  return (
    <SitePage seo={seo}>
      <SiteHero
        breadcrumbs={breadcrumbs}
        title={content.hero.hero.join(' ')}
        intro={content.hero.intro}
        image={{ media: media.team, alt: content.title }}
        actions={
          <nav aria-label={content.title}>
            <ul className="flex flex-wrap gap-2">
              {sections.map((section, index) => (
                <li key={section.label}>
                  <a
                    href={`#community-${index}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-4 text-[15px] font-bold text-white transition-colors hover:border-white hover:bg-white/10"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        }
      />

      <section
        aria-labelledby="community-intro"
        className={`${sectionClass} pt-16 lg:pt-28`}
      >
        <h2
          id="community-intro"
          className="max-w-4xl text-2xl leading-8 font-extrabold tracking-[-0.02em] lg:text-[2.75rem] lg:leading-[3.25rem]"
        >
          {content.intro}
        </h2>
      </section>

      {sections.map((section, index) =>
        index % 2 === 1 ? (
          <Band
            key={section.label}
            tone="white"
            id={`community-${index}`}
            labelledBy={`community-${index}-title`}
            className="my-10 scroll-mt-16 lg:my-16"
          >
            <div className="py-20 lg:py-28">
              <CommunitySection section={section} index={index} hint={hint} />
            </div>
          </Band>
        ) : (
          <section
            key={section.label}
            id={`community-${index}`}
            aria-labelledby={`community-${index}-title`}
            className={`${sectionClass} scroll-mt-24`}
          >
            <CommunitySection section={section} index={index} hint={hint} />
          </section>
        ),
      )}
    </SitePage>
  );
}
