'use client';

import { CalendarDays } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { buttonClass } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { Band } from '@/features/site/components/band';
import { CtaBand } from '@/features/site/components/cta-band';
import { EditorialSplit } from '@/features/site/components/editorial-split';
import { ProcessSteps } from '@/features/site/components/process-steps';
import { SectionHeading } from '@/features/site/components/section-heading';
import { HeroStats, SiteHero } from '@/features/site/components/site-hero';
import { SiteImage } from '@/features/site/components/site-image';
import { SitePage } from '@/features/site/components/site-page';
import { Testimonials } from '@/features/site/components/testimonials';
import { TextLink } from '@/features/site/components/text-link';
import { localized } from '@/features/site/paths';
import type {
  Media,
  Person,
  SitePageProps,
  TextBlock,
} from '@/features/site/types';
import {
  bodyClass,
  darkGhostButtonClass,
  h2Class,
  h3Class,
  sectionClass,
} from '@/features/site/typography';
import { ShellLink } from '@/layouts/app-shell/shell-link';
import { useFormatters } from '@/lib/format';

type Program = {
  code: string;
  name: string;
  pv: string;
  periods: number;
  prices: Partial<Record<'UZ' | 'KZ', string>>;
};

type BusinessProps = SitePageProps<{
  content: {
    business: { title: string; programs: string; opportunities: string };
    intro: string;
    about: {
      company: string;
      company_text: string;
      advantages: string;
      advantages_text: string;
      values: string[];
      quote: string;
    };
    home: Record<
      | 'partners'
      | 'partners_text'
      | 'process'
      | 'process_text'
      | 'partners_stat'
      | 'regions_stat'
      | 'founded_stat',
      string
    >;
    experience: Record<'partner_caption' | 'view_gallery', string>;
    teamIntro: string;
    steps: TextBlock[];
    testimonials: Person[];
    community: Array<TextBlock & { label: string; image: Media }>;
  };
  media: Record<
    'partners' | 'step1' | 'step2' | 'step3' | 'step4' | 'step5' | 'about2',
    Media
  >;
  programs: Program[];
}>;

function ProgramCard({
  program,
  locale,
}: {
  program: Program;
  locale: string;
}) {
  const { t } = useTranslation();
  const { region, points, unitsAsLocal } = useFormatters();
  const elite = program.code === 'elite';
  const label = program.code.toUpperCase();
  const price = program.prices[region.code];

  return (
    <article
      className={cn(
        'relative flex h-full flex-col gap-6 overflow-hidden rounded-card p-6 sm:p-8',
        elite
          ? 'bg-gradient-to-br from-plum to-plum-light text-white'
          : 'border border-line-strong bg-lavender',
      )}
    >
      <h3
        className={cn(
          'text-[1.75rem] leading-8 font-extrabold',
          elite ? 'text-gold' : 'text-primary-deep',
        )}
      >
        {label}
      </h3>
      <p
        className={cn(
          'text-5xl leading-none font-extrabold tracking-[-0.02em] sm:text-6xl',
          elite ? 'text-white' : 'text-primary-deep',
        )}
      >
        {points(program.pv)}
      </p>
      <p
        className={cn(
          'flex items-center gap-3 text-lg',
          elite ? 'text-white/90' : 'text-default-700',
        )}
      >
        <CalendarDays
          aria-hidden="true"
          size={24}
          strokeWidth={1.75}
          className={elite ? 'text-gold' : 'text-primary'}
        />
        {t('site.programs.periods', { count: program.periods })}
      </p>
      {price && (
        <p className={elite ? 'text-white/85' : 'text-default-700'}>
          {t('site.programs.price')}:{' '}
          <span
            className={cn(
              'text-xl font-extrabold tabular-nums',
              elite ? 'text-white' : 'text-ink',
            )}
          >
            {unitsAsLocal(price)}
          </span>
        </p>
      )}
      <ShellLink
        href={localized(locale, '/catalog')}
        className={buttonClass({
          variant: elite ? 'white' : 'primary',
          size: 'lg',
          block: true,
          className: 'mt-auto',
        })}
      >
        {t('site.programs.choose', { program: label })}
      </ShellLink>
    </article>
  );
}

export default function Business(props: BusinessProps) {
  const { t } = useTranslation();
  const { seo, breadcrumbs, locale, content, media, programs } = props;
  const { business, about, home, experience } = content;
  const join = (
    <ShellLink href="/register" className={buttonClass({ size: 'lg' })}>
      {t('site.business.join')}
    </ShellLink>
  );

  return (
    <SitePage seo={seo}>
      <SiteHero
        breadcrumbs={breadcrumbs}
        title={business.title}
        intro={content.intro}
        image={{ media: media.partners, alt: business.title }}
        actions={
          <>
            {join}
            {programs.length > 0 && (
              <a href="#programs" className={darkGhostButtonClass}>
                {t('site.business.programs')}
              </a>
            )}
          </>
        }
        footer={
          <HeroStats
            stats={[
              {
                value: '20 000+',
                label: home.partners_stat,
              },
              { value: '20', label: home.regions_stat },
              { value: '2024', label: home.founded_stat },
            ]}
          />
        }
      />

      {programs.length > 0 && (
        <section
          id="programs"
          aria-labelledby="business-programs"
          className={`${sectionClass} flex scroll-mt-24 flex-col gap-10 pt-16 lg:pt-28`}
        >
          <SectionHeading id="business-programs" title={business.programs} />
          <ul className="grid gap-4 md:grid-cols-2 lg:gap-6">
            {programs.map((program) => (
              <li key={program.code}>
                <ProgramCard program={program} locale={locale} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section
        id="process"
        aria-labelledby="business-process"
        className={cn(
          sectionClass,
          'flex scroll-mt-24 flex-col gap-10',
          programs.length === 0 && 'pt-16 lg:pt-28',
        )}
      >
        <SectionHeading
          id="business-process"
          title={home.process}
          text={home.process_text}
        />
        <ProcessSteps
          steps={content.steps}
          images={[
            media.step1,
            media.step2,
            media.step3,
            media.step4,
            media.step5,
          ]}
        />
      </section>

      <section
        aria-labelledby="business-opportunities"
        className={`${sectionClass} flex flex-col gap-10`}
      >
        <SectionHeading
          id="business-opportunities"
          title={business.opportunities}
          text={content.teamIntro}
        />
        <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
          {content.community.map((item, index) => (
            <li key={item.label} className="flex flex-col gap-5">
              <SiteImage
                media={item.image}
                alt=""
                sizes="(min-width: 768px) 560px, 100vw"
                className="aspect-[5/4] w-full rounded-[1.75rem] bg-lavender-soft object-cover"
              />
              <p className="text-sm leading-5 font-medium text-primary">
                {item.label}
              </p>
              <h3 className={h3Class}>{item.title}</h3>
              <p className="line-clamp-4 max-w-[60ch] text-default-600">
                {item.text}
              </p>
              <TextLink href={localized(locale, `/team#community-${index}`)}>
                {experience.view_gallery}
                <span className="sr-only">: {item.label}</span>
              </TextLink>
            </li>
          ))}
        </ul>
      </section>

      <Band
        tone="white"
        labelledBy="business-partners"
        className="my-10 lg:my-16"
      >
        <div className="grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:gap-16 lg:py-28">
          <div className="lg:col-span-4">
            <SectionHeading
              id="business-partners"
              title={home.partners}
              text={home.partners_text}
            />
          </div>
          <div className="min-w-0 lg:col-span-8">
            <Testimonials
              id="business-stories"
              label={experience.partner_caption}
              testimonials={content.testimonials}
            />
          </div>
        </div>
      </Band>

      <EditorialSplit
        reverse
        labelledBy="business-about"
        image={{ media: media.about2, alt: about.company }}
      >
        <p className="text-sm leading-5 font-medium text-primary">
          {about.company}
        </p>
        <h2 id="business-about" className={h2Class}>
          {about.advantages}
        </h2>
        <p className={`${bodyClass} text-default-700`}>{about.company_text}</p>
        <p className="font-bold">{about.advantages_text}</p>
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
        <TextLink href={localized(locale, '/about')}>
          {t('site.business.about')}
        </TextLink>
      </EditorialSplit>

      <CtaBand
        title={about.quote}
        actions={
          <>
            {join}
            <ShellLink
              href={localized(locale, '/catalog')}
              className={darkGhostButtonClass}
            >
              {t('shell.site.catalog')}
            </ShellLink>
          </>
        }
      />
    </SitePage>
  );
}
