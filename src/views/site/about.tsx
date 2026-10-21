'use client';

import { useTranslation } from 'react-i18next';

import { buttonClass } from '@/components/ui/button';
import { Band } from '@/features/site/components/band';
import { CtaBand } from '@/features/site/components/cta-band';
import { EditorialSplit } from '@/features/site/components/editorial-split';
import { SiteHero } from '@/features/site/components/site-hero';
import { SiteImage } from '@/features/site/components/site-image';
import { SitePage } from '@/features/site/components/site-page';
import { localized } from '@/features/site/paths';
import type { Media, SitePageProps } from '@/features/site/types';
import {
  bodyClass,
  darkGhostButtonClass,
  h2Class,
  h3Class,
} from '@/features/site/typography';
import { ShellLink } from '@/layouts/app-shell/shell-link';

type Principle = { label: string; title: string; text: string };

type AboutProps = SitePageProps<{
  content: {
    about: {
      hero: [string, string];
      intro: string;
      company: string;
      company_text: string;
      history: string;
      history_text: string;
      advantages: string;
      advantages_text: string;
      values: string[];
      principles: Principle[];
      quote: string;
    };
    who: string;
    team: string;
  };
  media: Record<
    | 'ribbon'
    | 'sphere'
    | 'life'
    | 'about1'
    | 'about2'
    | 'principle1'
    | 'principle2'
    | 'principle3',
    Media
  >;
}>;

export default function About(props: AboutProps) {
  const { t } = useTranslation();
  const { seo, breadcrumbs, locale, content, media } = props;
  const { about } = content;
  const principleImages = [
    media.principle1,
    media.principle2,
    media.principle3,
  ];

  return (
    <SitePage seo={seo}>
      <SiteHero
        breadcrumbs={breadcrumbs}
        title={about.hero.join(' ')}
        intro={about.intro}
        image={{ media: media.ribbon, alt: '' }}
      />

      <EditorialSplit
        labelledBy="about-company"
        className="pt-16 lg:pt-28"
        image={{ media: media.about1, alt: about.company }}
      >
        <h2 id="about-company" className={h2Class}>
          {about.company}
        </h2>
        <p className="max-w-[65ch] text-xl leading-8 font-medium text-ink lg:text-[1.375rem] lg:leading-9">
          {about.company_text}
        </p>
        <p className={`${bodyClass} text-default-600`}>{content.who}</p>
      </EditorialSplit>

      <EditorialSplit
        reverse
        labelledBy="about-history"
        image={{ media: media.life, alt: about.history }}
      >
        <p
          aria-hidden="true"
          className="text-7xl leading-none font-extrabold tracking-[-0.03em] text-primary lg:text-8xl"
        >
          2024
        </p>
        <h2 id="about-history" className={h2Class}>
          {about.history}
        </h2>
        <p className={`${bodyClass} text-default-600`}>{about.history_text}</p>
      </EditorialSplit>

      <EditorialSplit
        labelledBy="about-advantages"
        image={{ media: media.about2, alt: about.advantages }}
      >
        <h2 id="about-advantages" className={h2Class}>
          {about.advantages}
        </h2>
        <p className={`${bodyClass} text-default-600`}>
          {about.advantages_text}
        </p>
        <ul className="flex w-full flex-col">
          {about.values.map((value) => (
            <li
              key={value}
              className="border-t border-line-strong py-4 text-lg leading-7 font-medium last:border-b"
            >
              {value}
            </li>
          ))}
        </ul>
      </EditorialSplit>

      <Band tone="white" className="my-10 lg:my-16">
        <ul className="grid gap-12 py-20 md:grid-cols-3 md:gap-10 lg:py-28">
          {about.principles.map((principle, index) => (
            <li key={principle.title} className="flex flex-col gap-4">
              <SiteImage
                media={principleImages[index]}
                alt=""
                sizes="96px"
                width={96}
                height={96}
                className="size-24 object-contain"
              />
              <p className="text-sm leading-5 font-medium text-primary">
                {principle.label}
              </p>
              <h2 className={h3Class}>{principle.title}</h2>
              <p className="max-w-[40ch] text-default-600">{principle.text}</p>
            </li>
          ))}
        </ul>
      </Band>

      <CtaBand
        title={about.quote}
        actions={
          <>
            <ShellLink
              href={localized(locale, '/team')}
              className={buttonClass({ size: 'lg' })}
            >
              {content.team}
            </ShellLink>
            <ShellLink
              href={localized(locale, '/business')}
              className={darkGhostButtonClass}
            >
              {t('shell.site.business')}
            </ShellLink>
          </>
        }
      >
        <SiteImage
          media={media.sphere}
          alt=""
          sizes="320px"
          className="pointer-events-none absolute -top-10 right-0 -z-10 hidden w-80 opacity-40 lg:block"
        />
      </CtaBand>
    </SitePage>
  );
}
