'use client';

import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { buttonClass } from '@/components/ui/button';
import { Band } from '@/features/site/components/band';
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
import { bodyClass, h2Class, sectionClass } from '@/features/site/typography';
import { ShellLink } from '@/layouts/app-shell/shell-link';

type SelfCareProps = SitePageProps<{
  content: {
    care: {
      hero: [string, string];
      intro: string;
      manufacturing: string;
      manufacturer: string;
      manufacturing_text: string;
      manufacturing_detail: string;
      years: string;
      founded: string;
      location: string;
      standards: string;
      standards_intro: string;
      quality: TextBlock[];
      certificates: string;
      certificates_intro: string;
      bestsellers_text: string;
    };
    bestsellers: string;
    all_products: string;
    explore: string;
  };
  certificates: Array<{
    name: string;
    file: string;
    preview: Media;
    label: string;
  }>;
  media: Record<'skincare' | 'factory', Media>;
  products: SiteProduct[];
}>;

export default function SelfCare(props: SelfCareProps) {
  const { t } = useTranslation();
  const { seo, breadcrumbs, locale, content, certificates, media, products } =
    props;
  const { care } = content;
  const categoryUrl = localized(locale, '/catalog/cosmetics');

  return (
    <SitePage seo={seo}>
      <SiteHero
        breadcrumbs={breadcrumbs}
        title={care.hero.join(' ')}
        intro={care.intro}
        image={{ media: media.skincare, alt: seo.title }}
        actions={
          <ShellLink href={categoryUrl} className={buttonClass({ size: 'lg' })}>
            {content.explore}
          </ShellLink>
        }
      />

      <EditorialSplit
        labelledBy="care-manufacturing"
        className="pt-16 lg:pt-28"
        image={{ media: media.factory, alt: care.manufacturer }}
      >
        <h2 id="care-manufacturing" className={h2Class}>
          {care.manufacturing}
        </h2>
        <p className="text-sm leading-5 font-medium text-primary">
          {care.manufacturer}, Sanshui, {care.location}
        </p>
        <p className={`${bodyClass} text-default-700`}>
          {care.manufacturing_text}
        </p>
        <p className={`${bodyClass} text-default-600`}>
          {care.manufacturing_detail}
        </p>
        <dl className="mt-2 grid w-full grid-cols-2 border-t border-line-strong pt-6">
          <div className="flex flex-col-reverse gap-2 pr-4">
            <dt className="text-sm leading-5 font-medium text-muted">
              {care.years}
            </dt>
            <dd className="text-5xl leading-none font-extrabold tracking-[-0.02em] text-primary-deep">
              230+
            </dd>
          </div>
          <div className="flex flex-col-reverse gap-2 border-l border-line-strong pl-6">
            <dt className="text-sm leading-5 font-medium text-muted">
              {care.founded}
            </dt>
            <dd className="text-5xl leading-none font-extrabold tracking-[-0.02em] text-primary-deep">
              1790
            </dd>
          </div>
        </dl>
      </EditorialSplit>

      <Band tone="white" labelledBy="care-standards" className="my-10 lg:my-16">
        <div className="grid gap-12 py-20 lg:grid-cols-12 lg:gap-16 lg:py-28">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <SectionHeading
              id="care-standards"
              title={care.standards}
              text={care.standards_intro}
            />
            <ul className="flex flex-wrap gap-2">
              {['GMP', 'ISO 22716', 'GMPC', 'HALAL'].map((standard) => (
                <li
                  key={standard}
                  className="rounded-full border border-line-strong px-4 py-2 text-sm font-bold text-primary-deep"
                >
                  {standard}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col lg:col-span-7">
            {care.quality.map((quality, index) => (
              <details
                key={quality.title}
                name="care-quality"
                open={index === 0}
                className="group border-t border-line-strong last:border-b"
              >
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-5 text-[1.25rem] leading-7 font-bold [&::-webkit-details-marker]:hidden">
                  {quality.title}
                  <Plus
                    aria-hidden="true"
                    size={24}
                    strokeWidth={1.75}
                    className="shrink-0 text-primary transition-transform group-open:rotate-45 motion-reduce:transition-none"
                  />
                </summary>
                <p className={`${bodyClass} pb-6 text-default-600`}>
                  {quality.text}
                </p>
              </details>
            ))}
          </div>
        </div>
      </Band>

      <section
        aria-labelledby="care-bestsellers"
        className={`${sectionClass} flex flex-col gap-10`}
      >
        <SectionHeading
          id="care-bestsellers"
          title={content.bestsellers}
          text={care.bestsellers_text}
          action={
            <TextLink href={categoryUrl}>{content.all_products}</TextLink>
          }
        />
        <ProductGrid products={products} />
      </section>

      <section
        aria-labelledby="care-certificates"
        className={`${sectionClass} flex flex-col gap-10`}
      >
        <SectionHeading
          id="care-certificates"
          title={care.certificates}
          text={care.certificates_intro}
        />
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-8">
          {certificates.map((certificate) => (
            <li key={certificate.file}>
              <a
                href={certificate.file}
                target="_blank"
                rel="noopener"
                className="group flex flex-col gap-4"
              >
                <span className="block overflow-hidden rounded-[1.25rem] border border-line bg-white">
                  <SiteImage
                    media={certificate.preview}
                    alt=""
                    sizes="(min-width: 1024px) 360px, 50vw"
                    className="aspect-[637/900] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.02]"
                  />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="text-xl leading-7 font-bold group-hover:text-primary">
                    {certificate.name}
                  </span>
                  <span className="text-sm leading-5 font-medium text-muted">
                    {certificate.label}
                    <span className="sr-only">
                      {' '}
                      ({t('site.opensInNewTab')})
                    </span>
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </SitePage>
  );
}
