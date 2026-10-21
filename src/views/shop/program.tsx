'use client';

import Link from '@/components/link';
import { ArrowUpRight, CalendarDays, PackageOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Seo } from '@/components/seo';
import { BrandLoop } from '@/components/ui/brand-loop';
import { buttonClass } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionTitle } from '@/components/ui/typography';
import { ShopImg } from '@/features/shop/components/shop-image';
import { ShopTitle } from '@/features/shop/components/shop-title';
import type {
  ProgramData,
  PublicShopPageProps,
  VariantCardData,
} from '@/features/shop/types';
import { useMonths, useShopUrls } from '@/features/shop/use-shop';
import { useFormatters } from '@/lib/format';

type Props = PublicShopPageProps & {
  program: ProgramData;
  variants: VariantCardData[];
  upgradeUrl: string | null;
};

/** «Программа PRO»: points and months, then the ready-made sets. */
export default function Program({
  program,
  variants,
  upgradeUrl,
  seo,
  locale,
}: Props) {
  const { t } = useTranslation();
  const { points } = useFormatters();
  const months = useMonths();
  const urls = useShopUrls();

  return (
    <>
      <Seo seo={seo} locale={locale} />

      <ShopTitle back={{ href: urls.catalog, label: t('store.backToShop') }}>
        {t('store.programs.pageTitle', { name: program.label })}
      </ShopTitle>

      <Card
        tone="lavender"
        className="relative isolate mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 overflow-hidden sm:mb-8 lg:px-9 lg:py-8"
      >
        <BrandLoop className="absolute -right-10 -bottom-16 -z-10 h-40 w-auto opacity-60 lg:right-6 lg:-bottom-20 lg:h-56" />
        <p className="text-[2rem] leading-none font-extrabold tracking-[-0.02em] text-primary-deep tabular-nums sm:text-[2.5rem] lg:text-[3.5rem]">
          {points(program.points)}
        </p>
        <span
          aria-hidden="true"
          className="hidden h-10 w-px bg-line-strong min-[360px]:block lg:h-14"
        />
        <p className="flex items-center gap-2 text-base text-default-700 sm:text-lg lg:text-xl">
          <CalendarDays
            aria-hidden="true"
            size={26}
            strokeWidth={1.75}
            className="text-primary"
          />
          {months(program.months)}
        </p>
      </Card>

      {program.description && (
        <p className="-mt-2 mb-6 max-w-3xl text-[15px] text-muted sm:text-base">
          {program.description}
        </p>
      )}

      <section aria-labelledby="sets-title">
        <SectionTitle
          id="sets-title"
          subtitle={t('store.programs.eachSet', {
            points: points(program.points),
          })}
        >
          {t('store.programs.chooseSet')}
        </SectionTitle>

        {variants.length === 0 ? (
          <EmptyState icon={PackageOpen} title={t('store.programs.empty')} />
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {variants.map((variant, index) => (
              <li key={variant.id}>
                <article className="flex h-full flex-col rounded-card border border-line bg-surface p-2 transition-shadow hover:shadow-card">
                  <Link
                    href={variant.url}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="block aspect-[4/3] overflow-hidden rounded-[0.95rem] bg-lavender-soft"
                  >
                    <ShopImg
                      image={variant.image}
                      alt=""
                      eager={index < 2}
                      sizes="(min-width: 1024px) 300px, 50vw"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col px-1.5 pt-3 pb-1 sm:px-2">
                    <h3 className="line-clamp-2 text-[17px] leading-snug font-extrabold text-ink sm:text-lg">
                      <Link href={variant.url} className="hover:text-primary">
                        {variant.name}
                      </Link>
                    </h3>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                      <p className="text-xl font-extrabold text-primary-deep tabular-nums sm:text-2xl">
                        {points(program.points)}
                      </p>
                      <Link
                        href={variant.url}
                        aria-label={t('store.programs.selectSet', {
                          name: variant.name,
                        })}
                        className={buttonClass({
                          size: 'sm',
                          className: 'px-5 max-sm:w-full',
                        })}
                      >
                        {t('store.programs.select')}
                      </Link>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>

      {upgradeUrl && (
        <p className="mt-8">
          <Link
            href={upgradeUrl}
            className={buttonClass({ variant: 'secondary' })}
          >
            {t('store.programs.upgrade')}
            <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
        </p>
      )}
    </>
  );
}
