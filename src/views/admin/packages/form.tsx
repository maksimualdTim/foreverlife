'use client';

import { type FormEvent, useState } from 'react';

import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { toFormData } from '@/lib/forms/form-data';
import { useApiForm } from '@/lib/forms/use-api-form';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { BackLink } from '@/components/ui/typography';
import {
  AdminPageHeader,
  Panel,
  PanelHeader,
} from '@/features/admin/components/panel';
import { ProductPicker } from '@/features/commerce/product-picker';
import type { Composition, Package } from '@/features/commerce/types';
import {
  AdminField,
  adminInputClass as inputClass,
  FormErrors,
  ImagePicker,
} from '@/features/shop/components/admin-fields';
import { programName } from '@/lib/program-name';

type VariantForm = {
  id: number | null;
  name: string;
  description: string;
  is_active: boolean;
  image: File | null;
  remove_image: boolean;
  image_url: string | null;
  products: Composition;
};

const emptyVariant = (): VariantForm => ({
  id: null,
  name: '',
  description: '',
  is_active: true,
  image: null,
  remove_image: false,
  image_url: null,
  products: [],
});

const packageData = (pkg: Package) => ({
  slug: pkg.slug,
  name: pkg.name,
  description: pkg.description ?? '',
  program: pkg.program,
  prices: pkg.prices ?? { UZ: '', KZ: '' },
  pv: pkg.pv,
  activity_periods: pkg.activity_periods,
  is_active: pkg.is_active,
  image: null as File | null,
  remove_image: false,
  variants: pkg.variants.length
    ? pkg.variants.map((variant): VariantForm => ({
        id: variant.id,
        name: variant.name,
        description: variant.description ?? '',
        is_active: variant.is_active,
        image: null,
        remove_image: false,
        image_url: variant.image_url,
        products: variant.products.map((product) => ({
          product_id: String(product.id),
          quantity: product.pivot?.quantity ?? 1,
          product,
        })),
      }))
    : [emptyVariant()],
});

/** Program settings (PRO / ELITE), its ready-made sets and their contents. */
export default function PackageForm({ package: pkg }: { package: Package }) {
  const { t } = useTranslation();
  const router = useRouter();
  const form = useApiForm(packageData(pkg));
  const [expanded, setExpanded] = useState(0);
  const variant = form.data.variants[expanded];
  const errors = form.errors as Record<string, string | undefined>;
  const label = (pkg.code ?? pkg.program).toUpperCase();

  const updateVariant = (values: Partial<VariantForm>) =>
    form.setData(
      'variants',
      form.data.variants.map((item, index) =>
        index === expanded ? { ...item, ...values } : item,
      ),
    );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    form.transform((data) =>
      toFormData({
        ...data,
        _method: 'put',
        variants: data.variants.map(({ image_url, products, ...values }) => ({
          ...values,
          products: products.map(({ product_id, quantity }) => ({
            product_id,
            quantity,
          })),
        })),
      }),
    );
    void form.post<{ package: Package }>(`admin/packages/${pkg.id}`, {
      onSuccess: (result) => {
        const saved = packageData(result.package);
        form.setData(saved);
        form.setDefaults(saved);
        router.refresh();
      },
    });
  };

  return (
    <>
      <BackLink href="/office/admin/packages">
        {t('commerce.programsAdmin.back')}
      </BackLink>
      <AdminPageHeader
        title={label}
        description={`${pkg.name} · ${t('commerce.program')} ${programName(pkg.program)}`}
        actions={
          <Button type="submit" form="program-form" disabled={form.processing}>
            {t('commerce.save')}
          </Button>
        }
      />

      <form id="program-form" onSubmit={submit} className="grid gap-6">
        <FormErrors errors={errors} />
        {form.recentlySuccessful && (
          <p
            role="status"
            className="rounded-card bg-emerald-50 px-4 py-3 text-[15px] text-emerald-800"
          >
            {t('commerce.programsAdmin.saved')}
          </p>
        )}

        <Panel as="section" aria-labelledby="program-basics">
          <PanelHeader
            id="program-basics"
            title={t('commerce.programsAdmin.basics')}
            description={t('commerce.programsAdmin.pricesHint')}
          />
          <div className="grid items-start gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
            <ImagePicker
              label={t('commerce.image')}
              previous={form.data.remove_image ? null : pkg.image_url}
              file={form.data.image}
              onChange={(image) =>
                form.setData({ ...form.data, image, remove_image: false })
              }
              onRemove={() =>
                form.setData({ ...form.data, image: null, remove_image: true })
              }
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label={t('commerce.name')} error={errors.name}>
                <input
                  className={inputClass}
                  required
                  maxLength={150}
                  value={form.data.name}
                  onChange={(event) => form.setData('name', event.target.value)}
                />
              </AdminField>
              <AdminField label={t('shop.categories.slug')} error={errors.slug}>
                <input
                  className={inputClass}
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  maxLength={150}
                  value={form.data.slug}
                  onChange={(event) => form.setData('slug', event.target.value)}
                />
              </AdminField>
              <AdminField
                label={t('commerce.description')}
                error={errors.description}
                className="sm:col-span-2"
              >
                <textarea
                  className={inputClass}
                  maxLength={5000}
                  rows={3}
                  value={form.data.description}
                  onChange={(event) =>
                    form.setData('description', event.target.value)
                  }
                />
              </AdminField>
              <AdminField
                label={t('commerce.programsAdmin.points')}
                error={errors.pv}
              >
                <input
                  className={inputClass}
                  required
                  inputMode="decimal"
                  value={form.data.pv}
                  onChange={(event) => form.setData('pv', event.target.value)}
                />
              </AdminField>
              <AdminField
                label={t('commerce.duration')}
                error={errors.activity_periods}
              >
                <input
                  className={inputClass}
                  type="number"
                  min="1"
                  max="1200"
                  required
                  value={form.data.activity_periods}
                  onChange={(event) =>
                    form.setData('activity_periods', Number(event.target.value))
                  }
                />
              </AdminField>
              {['UZ', 'KZ'].map((market) => (
                <AdminField
                  key={market}
                  label={`${t('commerce.price')} · ${t(`shell.regions.${market}`)} · ${t('commerce.units')}`}
                  error={errors[`prices.${market}`]}
                >
                  <input
                    className={inputClass}
                    required
                    inputMode="decimal"
                    value={form.data.prices[market] ?? ''}
                    onChange={(event) =>
                      form.setData('prices', {
                        ...form.data.prices,
                        [market]: event.target.value,
                      })
                    }
                  />
                </AdminField>
              ))}
              <label className="flex min-h-11 items-center gap-3 text-[15px] font-bold text-ink sm:col-span-2">
                <input
                  type="checkbox"
                  className="size-5 accent-primary"
                  checked={form.data.is_active}
                  onChange={(event) =>
                    form.setData('is_active', event.target.checked)
                  }
                />
                {t('commerce.active')}
                <span className="font-normal text-muted">
                  · {t('commerce.programsAdmin.inactiveHint')}
                </span>
              </label>
            </div>
          </div>
        </Panel>

        <Panel as="section" aria-labelledby="program-sets">
          <PanelHeader
            id="program-sets"
            title={t('commerce.programsAdmin.sets')}
            actions={
              <Button
                size="sm"
                variant="secondary"
                icon={<Plus aria-hidden="true" size={18} />}
                onClick={() => {
                  form.setData('variants', [
                    ...form.data.variants,
                    emptyVariant(),
                  ]);
                  setExpanded(form.data.variants.length);
                }}
              >
                {t('commerce.addVariant')}
              </Button>
            }
          />
          <div className="grid gap-5 lg:grid-cols-[13rem_minmax(0,1fr)]">
            <nav
              className="flex flex-wrap content-start gap-2 lg:flex-col"
              aria-label={t('commerce.programsAdmin.sets')}
            >
              {form.data.variants.map((item, index) => (
                <button
                  type="button"
                  key={item.id ?? `new-${index}`}
                  aria-current={index === expanded ? 'true' : undefined}
                  className={cn(
                    'min-h-11 rounded-control border p-3 text-left text-[15px] transition-colors',
                    index === expanded
                      ? 'border-line-strong bg-lavender text-primary-deep'
                      : 'border-line bg-white hover:border-line-strong',
                  )}
                  onClick={() => setExpanded(index)}
                >
                  <span className="font-bold">
                    {item.name || `${t('commerce.variant')} ${index + 1}`}
                  </span>
                  <span className="mt-1 flex items-center gap-2 text-sm text-muted">
                    {item.products.length}
                    <Badge
                      size="sm"
                      tone={item.is_active ? 'success' : 'muted'}
                    >
                      {t(
                        item.is_active
                          ? 'commerce.active'
                          : 'commerce.inactive',
                      )}
                    </Badge>
                  </span>
                </button>
              ))}
            </nav>
            {variant && (
              <div className="grid min-w-0 gap-5">
                <div className="grid items-start gap-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
                  <ImagePicker
                    label={t('commerce.image')}
                    aspect="aspect-[4/3]"
                    previous={variant.remove_image ? null : variant.image_url}
                    file={variant.image}
                    onChange={(image) =>
                      updateVariant({ image, remove_image: false })
                    }
                    onRemove={() =>
                      updateVariant({ image: null, remove_image: true })
                    }
                  />
                  <div className="grid gap-4">
                    <AdminField
                      label={t('commerce.variant')}
                      error={errors[`variants.${expanded}.name`]}
                    >
                      <input
                        className={inputClass}
                        required
                        maxLength={150}
                        value={variant.name}
                        onChange={(event) =>
                          updateVariant({ name: event.target.value })
                        }
                      />
                    </AdminField>
                    <label className="flex min-h-11 items-center gap-3 text-[15px] font-bold text-ink">
                      <input
                        type="checkbox"
                        className="size-5 accent-primary"
                        checked={variant.is_active}
                        onChange={(event) =>
                          updateVariant({ is_active: event.target.checked })
                        }
                      />
                      {t('commerce.active')}
                    </label>
                    <AdminField label={t('commerce.description')}>
                      <textarea
                        className={inputClass}
                        rows={3}
                        value={variant.description}
                        onChange={(event) =>
                          updateVariant({ description: event.target.value })
                        }
                      />
                    </AdminField>
                  </div>
                </div>
                <ProductPicker
                  value={variant.products}
                  onChange={(products) => updateVariant({ products })}
                />
                {variant.id === null && form.data.variants.length > 1 && (
                  <Button
                    variant="danger"
                    size="sm"
                    className="justify-self-start"
                    onClick={() => {
                      form.setData(
                        'variants',
                        form.data.variants.filter(
                          (_, index) => index !== expanded,
                        ),
                      );
                      setExpanded(0);
                    }}
                  >
                    {t('commerce.remove')}
                  </Button>
                )}
              </div>
            )}
          </div>
        </Panel>

        <div className="flex justify-end">
          <Button type="submit" disabled={form.processing}>
            {t('commerce.save')}
          </Button>
        </div>
      </form>
    </>
  );
}
