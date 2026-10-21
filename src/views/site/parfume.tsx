'use client';

import { buttonClass } from '@/components/ui/button';
import { CtaBand } from '@/features/site/components/cta-band';
import { EditorialSplit } from '@/features/site/components/editorial-split';
import { ProductGrid } from '@/features/site/components/product-card';
import { SectionHeading } from '@/features/site/components/section-heading';
import { SiteHero } from '@/features/site/components/site-hero';
import { SiteImage } from '@/features/site/components/site-image';
import { SitePage } from '@/features/site/components/site-page';
import { TextLink } from '@/features/site/components/text-link';
import { localized } from '@/features/site/paths';
import type {
  Media,
  SitePageProps,
  SiteProduct,
  TextBlock,
} from '@/features/site/types';
import {
  bodyClass,
  h2Class,
  h3Class,
  sectionClass,
} from '@/features/site/typography';
import { ShellLink } from '@/layouts/app-shell/shell-link';

type ParfumeProps = SitePageProps<{
  content: {
    fragrance: {
      hero: [string, string];
      intro: string;
      partnership: string;
      partnership_text: string;
      features: TextBlock[];
      bestsellers_text: string;
      advantages: string;
      advantages_items: string[];
    };
    seluz: string;
    details: string;
    bestsellers: string;
    all_products: string;
    explore: string;
  };
  media: Record<
    'hero' | 'perfume' | 'seluz' | 'fragrance1' | 'fragrance2' | 'fragrance3',
    Media
  >;
  products: SiteProduct[];
}>;

export default function Parfume(props: ParfumeProps) {
  const { seo, breadcrumbs, locale, content, media, products } = props;
  const { fragrance } = content;
  const categoryUrl = localized(locale, '/catalog/perfumery');
  const featureImages = [media.fragrance1, media.fragrance2, media.fragrance3];
  const explore = (
    <ShellLink href={categoryUrl} className={buttonClass({ size: 'lg' })}>
      {content.explore}
    </ShellLink>
  );

  return (
    <SitePage seo={seo}>
      <SiteHero
        breadcrumbs={breadcrumbs}
        title={fragrance.hero.join(' ')}
        intro={fragrance.intro}
        image={{ media: media.hero, alt: seo.title }}
        actions={explore}
      />

      <EditorialSplit
        labelledBy="seluz-story"
        className="pt-16 lg:pt-28"
        image={{
          media: media.perfume,
          alt: fragrance.partnership,
          aspect: 'aspect-[4/5]',
        }}
      >
        <SiteImage
          media={media.seluz}
          alt="SELUZ"
          sizes="80px"
          width={80}
          height={80}
          className="size-20 rounded-full object-cover"
        />
        <h2 id="seluz-story" className={h2Class}>
          {fragrance.partnership}
        </h2>
        <p className={`${bodyClass} text-default-700`}>
          {fragrance.partnership_text}
        </p>
        <p className="max-w-[65ch] text-sm leading-6 text-muted">
          {content.seluz}
        </p>
      </EditorialSplit>

      <section
        aria-labelledby="fragrance-details"
        className={`${sectionClass} flex flex-col gap-10`}
      >
        <SectionHeading id="fragrance-details" title={content.details} />
        <ul className="grid gap-x-10 md:grid-cols-3">
          {fragrance.features.map((feature, index) => (
            <li
              key={feature.title}
              className="flex flex-col gap-4 border-t border-line-strong py-8"
            >
              <SiteImage
                media={featureImages[index]}
                alt=""
                sizes="48px"
                width={48}
                height={48}
                className="size-12"
              />
              <h3 className={h3Class}>{feature.title}</h3>
              <p className="max-w-[40ch] text-default-600">{feature.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="perfume-bestsellers"
        className={`${sectionClass} flex flex-col gap-10`}
      >
        <SectionHeading
          id="perfume-bestsellers"
          title={content.bestsellers}
          text={fragrance.bestsellers_text}
          action={
            <TextLink href={categoryUrl}>{content.all_products}</TextLink>
          }
        />
        <ProductGrid products={products} />
      </section>

      <CtaBand title={fragrance.advantages} actions={explore}>
        <ul className="grid gap-x-10 pb-20 sm:grid-cols-2 lg:pb-28">
          {fragrance.advantages_items.map((advantage) => (
            <li
              key={advantage}
              className="border-t border-gold/40 py-6 text-[1.375rem] leading-7 font-bold"
            >
              {advantage}
            </li>
          ))}
        </ul>
      </CtaBand>
    </SitePage>
  );
}
