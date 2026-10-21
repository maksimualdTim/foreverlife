'use client';

import { ArrowUpCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { BackLink, PageTitle } from '@/components/ui/typography';
import type { ShopPageProps } from '@/features/shop/types';
import { useAddToCart } from '@/features/shop/use-shop';
import { officeDateParts } from '@/i18n/date';
import { useFormatters } from '@/lib/format';

type Option = {
  ruleId: number;
  entitlementId: number;
  name: string;
  image: string | null;
  source: string;
  unitsTotal: string;
  localTotal: string;
  points: string;
  expiresAt: string;
  contents: Array<{ name: string; quantity: number; image: string | null }>;
};

type Props = ShopPageProps & {
  options: Option[];
  program: { name: string; label: string; url: string };
};

function UpgradeOption({ option }: { option: Option }) {
  const { t } = useTranslation();
  const { units, local, points } = useFormatters();
  const { add, pending, error } = useAddToCart();
  const { day, month, year } = officeDateParts(new Date(option.expiresAt));

  return (
    <Card as="article" padding="md" className="flex flex-col gap-4 sm:flex-row">
      <span className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-lavender-soft sm:w-48">
        {option.image && (
          <img
            src={option.image}
            alt=""
            width={192}
            height={144}
            loading="lazy"
            className="size-full object-cover"
          />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted">
          {t('store.upgrades.source', { name: option.source })}
        </p>
        <h2 className="text-xl font-extrabold text-ink">{option.name}</h2>
        <dl className="mt-3 grid gap-1 text-[15px]">
          <div className="flex flex-wrap gap-x-2">
            <dt className="text-muted">{t('store.upgrades.price')}:</dt>
            <dd className="font-bold text-ink">
              {units(option.unitsTotal)} ({local(option.localTotal)})
            </dd>
          </div>
          <div className="flex flex-wrap gap-x-2">
            <dt className="text-muted">{t('store.upgrades.points')}:</dt>
            <dd className="font-bold text-ink">{points(option.points)}</dd>
          </div>
        </dl>
        <p className="mt-1 text-[15px] text-muted">
          {t('store.upgrades.expires', { date: `${day}.${month}.${year}` })}
        </p>
        {option.contents.length > 0 && (
          <p className="mt-2 text-sm text-muted">
            {t('store.upgrades.additional')}:{' '}
            {option.contents
              .map((content) => `${content.name} × ${content.quantity}`)
              .join(', ')}
          </p>
        )}
        <Button
          className="mt-4"
          disabled={pending}
          onClick={() =>
            add(
              {
                type: 'package_upgrade',
                upgrade_rule_id: option.ruleId,
                entitlement_id: option.entitlementId,
              },
              'checkout',
            )
          }
        >
          {pending ? t('store.programs.paying') : t('store.programs.pay')}
        </Button>
        {error && (
          <p role="alert" className="mt-2 text-[15px] text-red-700">
            {error}
          </p>
        )}
      </div>
    </Card>
  );
}

/** PRO → ELITE upgrades available for the partner's active sets. */
export default function Upgrades({ options, program }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <BackLink href={program.url}>{t('store.programs.backToSets')}</BackLink>
      <PageTitle subtitle={t('store.upgrades.rule')}>
        {t('store.upgrades.title', { name: program.label })}
      </PageTitle>

      {options.length === 0 ? (
        <EmptyState icon={ArrowUpCircle} title={t('store.upgrades.empty')} />
      ) : (
        <ul className="flex max-w-4xl flex-col gap-4">
          {options.map((option) => (
            <li key={`${option.ruleId}-${option.entitlementId}`}>
              <UpgradeOption option={option} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
