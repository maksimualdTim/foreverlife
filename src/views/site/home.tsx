'use client';

import { useTranslation } from 'react-i18next';

import { buttonClass } from '@/components/ui/button';
import { ArticleGrid } from '@/features/site/components/article-card';
import { Band } from '@/features/site/components/band';
import { ContactsPanel } from '@/features/site/components/contacts-panel';
import { CtaBand } from '@/features/site/components/cta-band';
import { EditorialSplit } from '@/features/site/components/editorial-split';
import { Founders } from '@/features/site/components/founders';
import { ProcessSteps } from '@/features/site/components/process-steps';
import { ProductGrid } from '@/features/site/components/product-card';
import { SectionHeading } from '@/features/site/components/section-heading';
import { HeroStats, SiteHero } from '@/features/site/components/site-hero';
import { SiteImage } from '@/features/site/components/site-image';
import { SitePage } from '@/features/site/components/site-page';
import { Testimonials } from '@/features/site/components/testimonials';
import { TextLink } from '@/features/site/components/text-link';
import { localized } from '@/features/site/paths';
import type {
  ContactsContent,
  Media,
  Person,
  SiteArticle,
  SitePageProps,
  SiteProduct,
  TextBlock,
} from '@/features/site/types';
import {
  bodyClass,
  darkGhostButtonClass,
  h2Class,
  sectionClass,
} from '@/features/site/typography';
import { ShellLink } from '@/layouts/app-shell/shell-link';

type HomeProps = SitePageProps<{
  content: {
    home: Record<
      | 'intro'
      | 'collections'
      | 'collections_text'
      | 'featured'
      | 'team'
      | 'team_text'
      | 'partners'
      | 'partners_text'
      | 'process'
      | 'process_text'
      | 'news'
      | 'partners_stat'
      | 'regions_stat'
      | 'founded_stat',
      string
    >;
    experience: { home_headline: string[] } & Record<
      | 'story'
      | 'home_manifesto'
      | 'all_products'
      | 'care_caption'
      | 'perfume_caption'
      | 'view_gallery'
      | 'founder_caption'
      | 'people'
      | 'partner_caption',
      string
    >;
    nav: Record<'blog' | 'contacts', string>;
    types: Record<'perfumery' | 'cosmetics', string>;
    discover: string;
    founders: Array<Required<Person>>;
    testimonials: Person[];
    steps: TextBlock[];
    contacts: ContactsContent;
  };
  media: Record<
    | 'hero'
    | 'perfume'
    | 'sunset'
    | 'partners'
    | 'step1'
    | 'step2'
    | 'step3'
    | 'step4'
    | 'step5'
    | 'founder1'
    | 'founder2'
    | 'founder3',
    Media
  >;
  products: SiteProduct[];
  articles: SiteArticle[];
}>;

export default function Home(props: HomeProps) {
  const { t } = useTranslation();
  const { seo, locale, content, media, products, articles } = props;
  const { home, experience, nav, types } = content;

  const collections = [
    {
      page: 'parfume',
      image: media.perfume,
      title: types.perfumery,
      caption: experience.perfume_caption,
    },
    {
      page: 'self-care',
      image: media.sunset,
      title: types.cosmetics,
      caption: experience.care_caption,
    },
  ];

  return (
    <SitePage seo={seo}>
      <SiteHero
        title={experience.home_headline.join(' ')}
        intro={home.intro}
        image={{ media: media.hero, alt: types.perfumery }}
        actions={
          <>
            <ShellLink
              href={localized(locale, '/catalog')}
              className={buttonClass({ size: 'lg' })}
            >
              {content.discover}
            </ShellLink>
            <ShellLink
              href={localized(locale, '/business')}
              className={darkGhostButtonClass}
            >
              {t('site.business.join')}
            </ShellLink>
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

      <section
        id="collections"
        aria-labelledby="home-collections"
        className={`${sectionClass} flex scroll-mt-24 flex-col gap-10 pt-16 lg:pt-28`}
      >
        <SectionHeading
          id="home-collections"
          title={home.collections}
          text={home.collections_text}
        />
        <ul className="grid gap-4 md:grid-cols-2 lg:gap-6">
          {collections.map((collection) => (
            <li key={collection.page}>
              <ShellLink
                href={localized(locale, `/${collection.page}`)}
                className="group relative block overflow-hidden rounded-[1.75rem] bg-night text-white"
              >
                <SiteImage
                  media={collection.image}
                  alt=""
                  sizes="(min-width: 1200px) 580px, (min-width: 768px) 50vw, 100vw"
                  className="aspect-[5/4] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/25 to-night/0" />
                <span className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-6 lg:p-8">
                  <span className="text-[1.875rem] leading-[2.125rem] font-extrabold tracking-[-0.02em] lg:text-[2.5rem] lg:leading-[2.75rem]">
                    {collection.title}
                  </span>
                  <span className="text-base text-white/80 lg:text-lg">
                    {collection.caption}
                  </span>
                </span>
              </ShellLink>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="home-featured"
        className={`${sectionClass} flex flex-col gap-10`}
      >
        <SectionHeading
          id="home-featured"
          title={home.featured}
          action={
            <TextLink href={localized(locale, '/catalog')}>
              {experience.all_products}
            </TextLink>
          }
        />
        <ProductGrid products={products} />
      </section>

      <EditorialSplit
        id="team"
        labelledBy="home-team"
        image={{ media: media.partners, alt: home.team }}
      >
        <h2 id="home-team" className={h2Class}>
          {home.team}
        </h2>
        <p className={`${bodyClass} text-default-600`}>{home.team_text}</p>
        <TextLink href={localized(locale, '/team')}>
          {experience.view_gallery}
        </TextLink>
      </EditorialSplit>

      <Band tone="white" labelledBy="home-founders" className="my-10 lg:my-16">
        <div className="flex flex-col gap-12 py-20 lg:py-28">
          <SectionHeading
            id="home-founders"
            title={experience.people}
            text={experience.founder_caption}
            action={
              <TextLink href={localized(locale, '/about')}>
                {experience.story}
              </TextLink>
            }
          />
          <Founders
            founders={content.founders}
            portraits={[media.founder1, media.founder2, media.founder3]}
          />
        </div>
      </Band>

      <section
        id="partners"
        aria-labelledby="home-partners"
        className={`${sectionClass} grid scroll-mt-24 grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16`}
      >
        <div className="lg:col-span-4">
          <SectionHeading
            id="home-partners"
            title={home.partners}
            text={home.partners_text}
          />
        </div>
        <div className="min-w-0 lg:col-span-8">
          <Testimonials
            id="partner-stories"
            label={experience.partner_caption}
            testimonials={content.testimonials}
          />
        </div>
      </section>

      <section
        id="process"
        aria-labelledby="home-process"
        className={`${sectionClass} flex scroll-mt-24 flex-col gap-10`}
      >
        <SectionHeading
          id="home-process"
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
        id="news"
        aria-labelledby="home-news"
        className={`${sectionClass} flex scroll-mt-24 flex-col gap-10`}
      >
        <SectionHeading
          id="home-news"
          title={home.news}
          action={
            <TextLink href={localized(locale, '/blog')}>{nav.blog}</TextLink>
          }
        />
        <ArticleGrid articles={articles} />
      </section>

      <CtaBand
        id="contacts"
        title={experience.home_manifesto}
        actions={
          <>
            <ShellLink
              href={localized(locale, '/business')}
              className={buttonClass({ size: 'lg' })}
            >
              {t('site.business.join')}
            </ShellLink>
            <ShellLink
              href={localized(locale, '/contacts')}
              className={darkGhostButtonClass}
            >
              {nav.contacts}
            </ShellLink>
          </>
        }
      >
        <div className="pb-20 lg:pb-28">
          <ContactsPanel contacts={content.contacts} tone="dark" />
        </div>
      </CtaBand>
    </SitePage>
  );
}
