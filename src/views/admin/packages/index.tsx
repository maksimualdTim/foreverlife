'use client';

import { useState } from 'react';

import Link from '@/components/link';
import { useRouter } from 'next/navigation';
import { CalendarDays, Pencil, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useApiForm } from '@/lib/forms/use-api-form';

import { BrandLoop } from '@/components/ui/brand-loop';
import { Badge } from '@/components/ui/badge';
import { Button, buttonClass } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import {
  AdminPageHeader,
  Panel,
  PanelHeader,
} from '@/features/admin/components/panel';
import { ProductPicker } from '@/features/commerce/product-picker';
import type { Package, UpgradeRule } from '@/features/commerce/types';
import {
  adminInputClass as inputClass,
  FormErrors,
} from '@/features/shop/components/admin-fields';
import { formatMinorUnits, moneyToMinorUnits } from '@/features/wallet/money';
import { useFormatters } from '@/lib/format';
import { programName } from '@/lib/program-name';

type Props = { packages: Package[]; rules: UpgradeRule[] };

/** PRO and ELITE (never created or deleted here) and the PRO → ELITE upgrade rules. */
export default function Packages({ packages, rules }: Props) {
  const { t } = useTranslation();
  const { units, points } = useFormatters();
  const [editing, setEditing] = useState<number | 'new' | null>(null);

  return (
    <>
      <AdminPageHeader
        title={t('commerce.programsAdmin.title')}
        description={t('commerce.programsAdmin.description')}
      />
      <div className="grid gap-5 md:grid-cols-2">
        {packages.map((pkg) => {
          const elite = pkg.code === 'elite';

          return (
            <article
              key={pkg.id}
              className={cn(
                'relative isolate flex flex-col overflow-hidden rounded-card p-6',
                elite
                  ? 'bg-gradient-to-br from-plum to-night-soft text-white'
                  : 'border border-line-strong bg-lavender text-ink',
              )}
            >
              {elite && (
                <BrandLoop className="absolute -top-4 -right-10 -z-10 h-40 w-auto" />
              )}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2
                    className={cn(
                      'text-2xl font-extrabold',
                      elite ? 'text-gold' : 'text-primary-deep',
                    )}
                  >
                    {(pkg.code ?? pkg.program).toUpperCase()}
                  </h2>
                  <p
                    className={cn(
                      'text-sm',
                      elite ? 'text-white/80' : 'text-muted',
                    )}
                  >
                    {pkg.name} · {t('commerce.program')}{' '}
                    {programName(pkg.program)}
                  </p>
                </div>
                <Badge tone={pkg.is_active ? 'success' : 'muted'} size="sm">
                  {t(pkg.is_active ? 'commerce.active' : 'commerce.inactive')}
                </Badge>
              </div>
              <p className="mt-4 text-[2.5rem] leading-none font-extrabold tabular-nums">
                {points(pkg.pv)}
              </p>
              <p
                className={cn(
                  'mt-2 flex items-center gap-2 text-[15px]',
                  elite ? 'text-white/90' : 'text-default-700',
                )}
              >
                <CalendarDays aria-hidden="true" size={18} />
                {pkg.activity_periods} {t('commerce.periods')} ·{' '}
                {t('commerce.programsAdmin.setsCount', {
                  count: pkg.variants.length,
                })}
              </p>
              <p
                className={cn(
                  'mt-1 text-[15px] tabular-nums',
                  elite ? 'text-white/90' : 'text-default-700',
                )}
              >
                UZ {units(pkg.prices.UZ ?? '0')} · KZ{' '}
                {units(pkg.prices.KZ ?? '0')}
              </p>
              {!pkg.is_active && (
                <p
                  className={cn(
                    'mt-2 text-sm',
                    elite ? 'text-white/80' : 'text-muted',
                  )}
                >
                  {t('commerce.programsAdmin.inactiveHint')}
                </p>
              )}
              <Link
                href={`/office/admin/packages/${pkg.id}/edit`}
                className={buttonClass({
                  variant: elite ? 'white' : 'primary',
                  size: 'sm',
                  className: 'mt-5 self-start px-5',
                })}
              >
                <Pencil aria-hidden="true" size={16} />
                {t('commerce.programsAdmin.edit')}
                <span className="sr-only"> {pkg.code?.toUpperCase()}</span>
              </Link>
            </article>
          );
        })}
      </div>
      <Panel as="section" className="mt-8" aria-labelledby="rules-title">
        <PanelHeader
          id="rules-title"
          title={t('commerce.upgradeRules')}
          description={t('commerce.upgradeRule')}
          actions={
            <Button
              size="sm"
              variant="secondary"
              aria-expanded={editing === 'new'}
              onClick={() => setEditing(editing === 'new' ? null : 'new')}
              icon={<Plus aria-hidden="true" size={18} />}
            >
              {t('commerce.create')}
            </Button>
          }
        />
        {editing === 'new' && <RuleEditor key="new" packages={packages} />}
        <div className="mt-2 divide-y divide-line">
          {rules.map((rule) => (
            <div key={rule.id} className="py-4">
              <button
                type="button"
                aria-expanded={editing === rule.id}
                className="flex min-h-11 w-full flex-wrap items-center justify-between gap-3 rounded-control text-left text-[15px] hover:text-primary"
                onClick={() => setEditing(editing === rule.id ? null : rule.id)}
              >
                <span>
                  <strong>
                    {rule.source_variant.package?.name} /{' '}
                    {rule.source_variant.name}
                  </strong>{' '}
                  →{' '}
                  <strong>
                    {rule.target_variant.package?.name} /{' '}
                    {rule.target_variant.name}
                  </strong>
                  <span className="mt-1 block text-sm text-muted">
                    {rule.market} ·{' '}
                    {t(
                      rule.is_active ? 'commerce.active' : 'commerce.inactive',
                    )}
                  </span>
                </span>
                <span className="font-bold text-primary">
                  {t('commerce.edit')}
                </span>
              </button>
              {editing === rule.id && (
                <RuleEditor key={rule.id} packages={packages} rule={rule} />
              )}
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}
function RuleEditor({
  packages,
  rule,
}: {
  packages: Package[];
  rule?: UpgradeRule;
}) {
  const { t } = useTranslation();
  const [sourcePackage, setSourcePackage] = useState(
    String(rule?.source_variant.package_id ?? ''),
  );
  const [targetPackage, setTargetPackage] = useState(
    String(rule?.target_variant.package_id ?? ''),
  );
  const [sourceQuery, setSourceQuery] = useState('');
  const [targetQuery, setTargetQuery] = useState('');
  const [sourceVariantQuery, setSourceVariantQuery] = useState('');
  const [targetVariantQuery, setTargetVariantQuery] = useState('');
  const router = useRouter();
  const form = useApiForm({
    source_variant_id: String(rule?.source_variant_id ?? ''),
    target_variant_id: String(rule?.target_variant_id ?? ''),
    market: rule?.market ?? 'UZ',
    is_active: rule?.is_active ?? true,
    products:
      rule?.products.map((product) => ({
        product_id: String(product.id),
        quantity: product.pivot?.quantity ?? 1,
        product,
      })) ?? [],
  });
  const source = packages.find((pkg) => String(pkg.id) === sourcePackage);
  const target = packages.find((pkg) => String(pkg.id) === targetPackage);
  const price =
    moneyToMinorUnits(target?.prices[form.data.market] ?? '0') -
    moneyToMinorUnits(source?.prices[form.data.market] ?? '0');
  const pv =
    moneyToMinorUnits(target?.pv ?? '0') - moneyToMinorUnits(source?.pv ?? '0');
  return (
    <form
      className="mt-4 grid gap-5 rounded-card bg-canvas p-4 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        form.transform((data) => ({
          ...data,
          products: data.products.map(({ product_id, quantity }) => ({
            product_id,
            quantity,
          })),
        }));
        const options = { onSuccess: () => router.refresh() };
        if (rule)
          void form.patch(`admin/package-upgrade-rules/${rule.id}`, options);
        else void form.post('admin/package-upgrade-rules', options);
      }}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        {(['source', 'target'] as const).map((side) => {
          const selected = side === 'source' ? sourcePackage : targetPackage;
          const selectedPackage = side === 'source' ? source : target;
          const query = side === 'source' ? sourceQuery : targetQuery;
          const variantQuery =
            side === 'source' ? sourceVariantQuery : targetVariantQuery;
          return (
            <fieldset
              key={side}
              className="rounded-card border border-line bg-white p-4"
            >
              <legend className="px-2 text-sm font-semibold">
                {t(`commerce.${side}`)}
              </legend>
              <label className="text-sm text-muted">
                {t('commerce.search')}
                <input
                  className={inputClass}
                  value={query}
                  onChange={(event) =>
                    side === 'source'
                      ? setSourceQuery(event.target.value)
                      : setTargetQuery(event.target.value)
                  }
                />
              </label>
              <label className="mt-3 block text-sm">
                {t('commerce.packages')}
                <select
                  className={inputClass}
                  required
                  value={selected}
                  onChange={(event) => {
                    if (side === 'source') setSourcePackage(event.target.value);
                    else setTargetPackage(event.target.value);
                    form.setData(`${side}_variant_id`, '');
                  }}
                >
                  <option value="">{t('commerce.choose')}</option>
                  {packages
                    .filter(
                      (pkg) =>
                        pkg.program === (side === 'source' ? 'B' : 'C') &&
                        (String(pkg.id) === selected ||
                          pkg.name
                            .toLocaleLowerCase()
                            .includes(query.toLocaleLowerCase())),
                    )
                    .map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name}
                      </option>
                    ))}
                </select>
              </label>
              <label className="mt-3 block text-sm">
                {t('commerce.search')} · {t('commerce.variant')}
                <input
                  type="search"
                  className={inputClass}
                  value={variantQuery}
                  disabled={!selectedPackage}
                  onChange={(event) =>
                    side === 'source'
                      ? setSourceVariantQuery(event.target.value)
                      : setTargetVariantQuery(event.target.value)
                  }
                />
              </label>
              <label className="mt-3 block text-sm">
                {t('commerce.variant')}
                <select
                  className={inputClass}
                  required
                  disabled={!selectedPackage}
                  value={form.data[`${side}_variant_id`]}
                  onChange={(event) =>
                    form.setData(`${side}_variant_id`, event.target.value)
                  }
                >
                  <option value="">{t('commerce.choose')}</option>
                  {selectedPackage?.variants
                    .filter(
                      (variant) =>
                        String(variant.id) ===
                          form.data[`${side}_variant_id`] ||
                        variant.name
                          .toLocaleLowerCase()
                          .includes(variantQuery.toLocaleLowerCase()),
                    )
                    .map((variant) => (
                      <option key={variant.id} value={variant.id}>
                        {variant.name}
                      </option>
                    ))}
                </select>
              </label>
            </fieldset>
          );
        })}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          {t('commerce.market')}
          <select
            className={inputClass}
            value={form.data.market}
            onChange={(event) => form.setData('market', event.target.value)}
          >
            <option>UZ</option>
            <option>KZ</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.data.is_active}
            onChange={(event) =>
              form.setData('is_active', event.target.checked)
            }
          />
          {t('commerce.active')}
        </label>
      </div>
      <h3 className="font-semibold">{t('commerce.additionalProducts')}</h3>
      <ProductPicker
        value={form.data.products}
        onChange={(products) => form.setData('products', products)}
      />
      <div className="rounded-card border border-line-strong bg-white p-4 text-[15px]">
        <p>
          {t('commerce.price')}:{' '}
          <strong>
            {formatMinorUnits(price)} {t('commerce.units')}
          </strong>
        </p>
        <p className="mt-2">
          {t('commerce.additionalPv')}: <strong>{formatMinorUnits(pv)}</strong>
        </p>
        <p className="mt-2 text-sm text-muted">
          {source?.name} → {target?.name}
        </p>
        {(price < 0n || pv < 0n) && (
          <p className="mt-2 text-red-700">{t('commerce.routeInvalid')}</p>
        )}
      </div>
      <FormErrors errors={form.errors} />
      <Button
        type="submit"
        className="justify-self-start"
        disabled={
          form.processing ||
          !form.data.source_variant_id ||
          !form.data.target_variant_id ||
          price < 0n ||
          pv < 0n
        }
      >
        {t('commerce.save')}
      </Button>
    </form>
  );
}
