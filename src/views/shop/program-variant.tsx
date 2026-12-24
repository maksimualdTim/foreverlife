'use client';

import Link from '@/components/link';
import { CalendarDays, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Seo } from '@/components/seo';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BackLink, SectionTitle } from '@/components/ui/typography';
import { PackageNotice } from '@/features/shop/components/package-notice';
import { LocalPrice } from '@/features/shop/components/product-card';
import { RegionSelect } from '@/features/shop/components/region-select';
import { ShopImg } from '@/features/shop/components/shop-image';
import type {
  ProgramData,
  PublicShopPageProps,
  PurchaseTerms,
  ShopImage,
  VariantDetailsData,
} from '@/features/shop/types';
import { useAddToCart, useMonths } from '@/features/shop/use-shop';
import { officeDateParts } from '@/i18n/date';
import { useFormatters } from '@/lib/format';

type Props = PublicShopPageProps &
  PurchaseTerms & {
    program: ProgramData;
    variant: VariantDetailsData;
    canPurchase: boolean;
  };

/**
 * A ready-made set: fixed contents, cost in the visitor's currency, «Оплатить».
 * A partner on a running PRO sees an ELITE set as an upgrade: the difference in
 * price and the additional products; the server puts the upgrade in the cart.
 */
export default function ProgramVariant({
  program,
  variant,
  canPurchase,
  upgradeOnly,
  upgrade,
  notice,
  seo,
  locale,
}: Props) {
  const { t } = useTranslation();
  const { points, units } = useFormatters();
  const months = useMonths();
  const { add, pending, error } = useAddToCart();
  const blocked = !canPurchase
    ? t('store.staffOnly')
    : upgradeOnly
      ? upgrade === null
        ? t('store.programs.upgradeUnavailable')
        : null
      : !variant.available || variant.price === null
        ? t('store.programs.unavailable')
        : null;
  const contents: Array<{
    key: string | number;
    name: string;
    quantity: number;
    image: ShopImage | null;
    url: string | null;
  }> = upgrade
    ? upgrade.contents.map((item, index) => ({
        ...item,
        key: index,
        image:
          item.image === null
            ? null
            : { src: item.image, srcset: null, width: null, height: null },
        url: null,
      }))
    : variant.contents.map((item) => ({ ...item, key: item.id }));
  const expires = upgrade && officeDateParts(new Date(upgrade.expiresAt));

  return (
    <>
      <Seo seo={seo} locale={locale} />

      <BackLink href={program.url}>{t('store.programs.backToSets')}</BackLink>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-8">
        <div className="relative overflow-hidden rounded-card border border-line bg-lavender-soft shadow-card lg:sticky lg:top-24">
          <div className="relative z-10 p-4 sm:p-6">
            <p className="text-base font-bold text-primary-deep">
              {program.label}
              <span aria-hidden="true"> · </span>
              <span className="sr-only">, </span>
              {points(program.points)}
            </p>
            <h1 className="mt-1 max-w-[18ch] text-[2rem] leading-[1.08] font-extrabold tracking-tight text-ink sm:text-[2.5rem]">
              {variant.name}
            </h1>
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-line-strong bg-white/85 px-3 py-1.5 text-[15px] text-default-700">
              <CalendarDays
                aria-hidden="true"
                size={20}
                strokeWidth={1.75}
                className="text-primary"
              />
              {months(program.months)}
            </p>
          </div>
          <div className="aspect-[4/3] w-full sm:aspect-[16/10]">
            <ShopImg
              image={variant.image}
              alt={variant.name}
              eager
              sizes="(min-width: 1024px) 600px, 100vw"
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          {variant.description && (
            <p className="text-[15px] text-muted sm:text-base">
              {variant.description}
            </p>
          )}

          <section aria-labelledby="composition-title">
            <SectionTitle id="composition-title" className="mb-3">
              {upgrade
                ? t('store.upgrades.additional')
                : t('store.programs.composition')}
            </SectionTitle>
            <Card padding="none">
              <ul className="divide-y divide-line px-3 sm:px-4">
                {contents.map((item) => (
                  <li key={item.key} className="flex items-center gap-4 py-3">
                    <span className="size-14 shrink-0 overflow-hidden rounded-xl bg-lavender-soft sm:size-16">
                      <ShopImg image={item.image} alt="" sizes="64px" />
                    </span>
                    {item.url === null ? (
                      <span className="min-w-0 flex-1 text-[17px] font-bold text-ink">
                        {item.name}
                      </span>
                    ) : (
                      <Link
                        href={item.url}
                        className="min-w-0 flex-1 text-[17px] font-bold text-ink hover:text-primary"
                      >
                        {item.name}
                      </Link>
                    )}
                    <span className="shrink-0 text-[15px] text-muted tabular-nums">
                      {t('store.programs.pieces', { count: item.quantity })}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </section>

          <p className="flex items-center justify-center gap-2 rounded-control bg-lavender px-4 py-3 text-[15px] text-primary-deep">
            <Lock aria-hidden="true" size={18} strokeWidth={1.75} />
            {t('store.programs.fixed')}
          </p>

          <div className="flex justify-end">
            <RegionSelect />
          </div>

          <Card
            padding="md"
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <h2 className="text-lg font-bold text-ink sm:text-xl">
              {upgrade
                ? t('store.programs.upgradeCost')
                : t('store.programs.cost')}
            </h2>
            <LocalPrice
              value={upgrade ? upgrade.localTotal : variant.price}
              className="text-2xl font-extrabold text-primary-deep sm:text-[1.75rem]"
            />
            {upgrade && expires && (
              <p className="w-full text-[15px] text-muted">
                {t('store.programs.upgradeNote', {
                  amount: units(upgrade.unitsTotal),
                  points: points(upgrade.points),
                  date: `${expires.day}.${expires.month}.${expires.year}`,
                })}
              </p>
            )}
          </Card>

          <PackageNotice notice={notice} />

          <Button
            size="lg"
            block
            disabled={blocked !== null || pending}
            onClick={() =>
              add(
                { type: 'package_purchase', package_variant_id: variant.id },
                'checkout',
              )
            }
          >
            {pending
              ? t('store.programs.paying')
              : upgrade
                ? t('store.programs.upgradePay', { name: program.label })
                : t('store.programs.pay')}
          </Button>
          {blocked !== null && (
            <p className="text-center text-[15px] text-muted">{blocked}</p>
          )}
          {error && (
            <p role="alert" className="text-center text-[15px] text-red-700">
              {error}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
