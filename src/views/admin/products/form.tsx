'use client';

import { useRouter } from 'next/navigation';
import Link from '@/components/link';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { toFormData } from '@/lib/forms/form-data';
import { useApiForm } from '@/lib/forms/use-api-form';
import { BackLink } from '@/components/ui/typography';
import { RichTextEditor } from '@/components/rich-text-editor';
import {
  type CategoryOption,
  productLocales,
  type ProductData,
  type ProductLocale,
  type ProductTranslation,
} from './types';

type Props = {
  product: ProductData | null;
  categories: CategoryOption[];
  saveUrl: string;
  indexUrl: string;
};
const inputClass =
  'mt-2 w-full rounded-control border border-line bg-white px-4 py-3 text-[15px] text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/15';

export default function ProductFormPage({
  product,
  categories,
  saveUrl,
  indexUrl,
}: Props) {
  const { t } = useTranslation();
  const [locale, setLocale] = useState<ProductLocale>('ru');
  const [tab, setTab] = useState<'content' | 'details'>('content');
  const fileInput = useRef<HTMLInputElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const emptyTranslation = (): ProductTranslation => ({
    name: '',
    category: '',
    product_type: '',
    short_description: '',
    details: [{ title: '', content: '' }],
  });
  const router = useRouter();
  const form = useApiForm({
    slug: product?.slug ?? '',
    category_id: product?.category_id ?? categories[0]?.id ?? '',
    sku: product?.sku ?? '',
    translations: product?.translations ?? {
      ru: emptyTranslation(),
      kk: emptyTranslation(),
      uz: emptyTranslation(),
    },
    regions: {
      uz: { price: '0.00', pv: '0.00', stock: 0, ...product?.regions.uz },
      kk: { price: '0.00', pv: '0.00', stock: 0, ...product?.regions.kk },
    },
    gallery: product?.gallery.map((image) => image.src) ?? [],
    images: [] as File[],
  });
  const errors = form.errors as Record<string, string>;
  const text = form.data.translations[locale];
  const updateTranslation = <K extends keyof ProductTranslation>(
    field: K,
    value: ProductTranslation[K],
  ) => {
    form.setData('translations', {
      ...form.data.translations,
      [locale]: { ...text, [field]: value },
    });
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    form.transform((data) =>
      toFormData(product ? { ...data, _method: 'put' } : data),
    );
    void form.post<{ product: ProductData }>(saveUrl, {
      onSuccess: ({ product: saved }) => {
        if (!product) {
          router.push(`/office/admin/products/${saved.id}/edit`);

          return;
        }

        router.refresh();
        form.setData(
          'gallery',
          saved.gallery.map((image) => image.src),
        );
        form.setData('images', []);
        if (fileInput.current) fileInput.current.value = '';
      },
    });
  };
  const remove = () => {
    setDeleting(true);
    api
      .delete(saveUrl)
      .then(() => router.push(indexUrl))
      .catch(() => setDeleting(false));
  };
  const title = t(product ? 'shop.edit' : 'shop.create');

  return (
    <>
      <form onSubmit={submit} className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <BackLink href={indexUrl}>{t('shop.products')}</BackLink>
            <h1 className="text-[1.75rem] leading-tight font-extrabold tracking-[-0.02em] text-ink sm:text-[2rem]">
              {title}
            </h1>
          </div>
          <button
            type="submit"
            disabled={form.processing || deleting}
            className="rounded-control bg-primary px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {t(form.processing ? 'shop.saving' : 'shop.save')}
          </button>
        </header>
        {Object.keys(errors).length > 0 && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <p className="font-semibold">{t('shop.fixErrors')}</p>
            <ul className="mt-2 list-inside list-disc">
              {Object.entries(errors).map(([field, message]) => (
                <li key={field}>{message}</li>
              ))}
            </ul>
          </div>
        )}
        {form.recentlySuccessful && (
          <p role="status" className="mb-5 text-sm text-emerald-700">
            {t('shop.saved')}
          </p>
        )}
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <section className="space-y-5 rounded-card border border-line bg-white p-5 sm:p-6">
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label={t('shop.language')}
              >
                {productLocales.map((language) => (
                  <button
                    key={language}
                    type="button"
                    aria-pressed={locale === language}
                    onClick={() => setLocale(language)}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold ${locale === language ? 'bg-primary text-white' : 'bg-default-100 text-default-700'}`}
                  >
                    {language.toUpperCase()}
                    {Object.keys(errors).some((field) =>
                      field.startsWith(`translations.${language}.`),
                    )
                      ? ' •'
                      : ''}
                  </button>
                ))}
              </div>
              <div
                className="flex gap-4 border-b border-line"
                role="group"
                aria-label={t('shop.content')}
              >
                {(['content', 'details'] as const).map((section) => (
                  <button
                    key={section}
                    type="button"
                    aria-pressed={tab === section}
                    onClick={() => setTab(section)}
                    className={`border-b-2 pb-3 text-sm font-medium ${tab === section ? 'border-primary text-primary' : 'border-transparent text-muted'}`}
                  >
                    {t(`shop.${section}`)}
                  </button>
                ))}
              </div>
              {tab === 'content' ? (
                <>
                  {(['name', 'product_type'] as const).map((field) => (
                    <Field
                      key={field}
                      label={`${t(`shop.${field}`)} · ${locale.toUpperCase()}`}
                      error={errors[`translations.${locale}.${field}`]}
                    >
                      <input
                        aria-label={`${t(`shop.${field}`)} · ${locale.toUpperCase()}`}
                        value={text[field]}
                        maxLength={255}
                        onChange={(event) =>
                          updateTranslation(field, event.target.value)
                        }
                        className={inputClass}
                      />
                    </Field>
                  ))}
                  <RichTextEditor
                    key={`description-${locale}`}
                    id={`description-${locale}`}
                    label={`${t('shop.short_description')} · ${locale.toUpperCase()}`}
                    value={text.short_description}
                    onChange={(value) =>
                      updateTranslation('short_description', value)
                    }
                    error={errors[`translations.${locale}.short_description`]}
                  />
                </>
              ) : (
                <div className="space-y-6">
                  {text.details.map((section, index) => (
                    <div
                      key={`${locale}-${index}`}
                      className="space-y-3 rounded-xl border border-line p-4"
                    >
                      <Field
                        label={t('shop.sectionTitle')}
                        error={
                          errors[
                            `translations.${locale}.details.${index}.title`
                          ]
                        }
                      >
                        <input
                          aria-label={`${t('shop.sectionTitle')} ${index + 1}`}
                          className={inputClass}
                          value={section.title}
                          maxLength={255}
                          onChange={(event) =>
                            updateTranslation(
                              'details',
                              text.details.map((item, current) =>
                                current === index
                                  ? { ...item, title: event.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                      </Field>
                      <RichTextEditor
                        id={`details-${locale}-${index}`}
                        label={t('shop.sectionContent')}
                        value={section.content}
                        onChange={(value) =>
                          updateTranslation(
                            'details',
                            text.details.map((item, current) =>
                              current === index
                                ? { ...item, content: value }
                                : item,
                            ),
                          )
                        }
                        error={
                          errors[
                            `translations.${locale}.details.${index}.content`
                          ]
                        }
                      />
                      <button
                        type="button"
                        disabled={text.details.length === 1}
                        className="text-sm text-red-700 disabled:opacity-30"
                        onClick={() =>
                          updateTranslation(
                            'details',
                            text.details.filter(
                              (_, current) => current !== index,
                            ),
                          )
                        }
                      >
                        {t('shop.removeSection')}
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    disabled={text.details.length >= 20}
                    className="text-sm font-semibold text-primary disabled:opacity-50"
                    onClick={() =>
                      updateTranslation('details', [
                        ...text.details,
                        { title: '', content: '' },
                      ])
                    }
                  >
                    + {t('shop.addSection')}
                  </button>
                </div>
              )}
            </section>
            <section className="space-y-4 rounded-card border border-line bg-white p-5 sm:p-6">
              <h2 className="font-semibold">{t('shop.gallery')}</h2>
              <p className="text-xs text-muted">{t('shop.galleryHelp')}</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {form.data.gallery.map((src, index) => (
                  <div key={src} className="rounded-xl border border-line p-2">
                    <img
                      src={src}
                      alt={`${t('shop.image')} ${index + 1}`}
                      className="h-32 w-full rounded-lg object-cover"
                    />
                    <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs">
                      <button
                        type="button"
                        disabled={index === 0}
                        aria-label={t('shop.moveImage')}
                        className="text-primary disabled:opacity-30"
                        onClick={() => {
                          const gallery = [...form.data.gallery];
                          [gallery[index - 1], gallery[index]] = [
                            gallery[index],
                            gallery[index - 1],
                          ];
                          form.setData('gallery', gallery);
                        }}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        className="text-red-700"
                        onClick={() =>
                          form.setData(
                            'gallery',
                            form.data.gallery.filter((image) => image !== src),
                          )
                        }
                      >
                        {t('shop.remove')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <Field label={t('shop.upload')} error={errors.gallery}>
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="mt-2 block w-full text-sm"
                  onChange={(event) =>
                    form.setData('images', Array.from(event.target.files ?? []))
                  }
                />
              </Field>
              {form.data.images.map((image, index) => (
                <p
                  key={`${image.name}-${index}`}
                  className="text-xs text-muted"
                >
                  {image.name}
                </p>
              ))}
              {form.progress !== null && (
                <progress
                  className="w-full"
                  max="100"
                  value={form.progress}
                  aria-label={t('shop.upload')}
                />
              )}
            </section>
          </div>
          <aside className="space-y-6">
            <section className="space-y-4 rounded-card border border-line bg-white p-5">
              <Field label={t('shop.slug')} error={errors.slug}>
                <input
                  value={form.data.slug}
                  onChange={(event) => form.setData('slug', event.target.value)}
                  className={inputClass}
                  maxLength={180}
                  required
                />
              </Field>
              <Field label={t('shop.category')} error={errors.category_id}>
                <select
                  required
                  value={form.data.category_id}
                  onChange={(event) =>
                    form.setData('category_id', Number(event.target.value))
                  }
                  className={inputClass}
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                      {category.is_active
                        ? ''
                        : ` (${t('shop.categories.hidden')})`}
                    </option>
                  ))}
                </select>
              </Field>
              <p className="-mt-2 text-sm text-muted">
                <Link
                  href="/office/admin/categories"
                  className="font-medium text-primary hover:underline"
                >
                  {t('shop.categoryHelp')}
                </Link>
              </p>
              <Field label="SKU" error={errors.sku}>
                <input
                  value={form.data.sku}
                  onChange={(event) => form.setData('sku', event.target.value)}
                  className={inputClass}
                  maxLength={100}
                />
              </Field>
            </section>
            {(['uz', 'kk'] as const).map((region) => (
              <section
                key={region}
                className="space-y-4 rounded-card border border-line bg-white p-5"
              >
                <h2 className="font-semibold">
                  {t(region === 'uz' ? 'shell.regions.UZ' : 'shell.regions.KZ')}{' '}
                  · {t('commerce.units')}
                </h2>
                {(['price', 'pv', 'stock'] as const).map((field) => (
                  <Field
                    key={field}
                    label={t(`shop.${field}`)}
                    error={errors[`regions.${region}.${field}`]}
                  >
                    <input
                      type="number"
                      min="0"
                      max={field === 'stock' ? '2147483647' : '999999999999.99'}
                      step={field === 'stock' ? '1' : '0.01'}
                      required
                      value={form.data.regions[region][field]}
                      onChange={(event) =>
                        form.setData('regions', {
                          ...form.data.regions,
                          [region]: {
                            ...form.data.regions[region],
                            [field]: event.target.value,
                          },
                        })
                      }
                      className={inputClass}
                    />
                  </Field>
                ))}
              </section>
            ))}
            {product && (
              <section className="rounded-card border border-red-200 bg-white p-5">
                {confirmDelete ? (
                  <>
                    <p className="text-sm">{t('shop.deleteConfirm')}</p>
                    <div className="mt-4 flex gap-4">
                      <button
                        type="button"
                        disabled={deleting || form.processing}
                        onClick={remove}
                        className="text-sm font-semibold text-red-700"
                      >
                        {t('shop.delete')}
                      </button>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => setConfirmDelete(false)}
                        className="text-sm text-muted"
                      >
                        {t('shop.cancel')}
                      </button>
                    </div>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="text-sm text-red-700"
                  >
                    {t('shop.delete')}
                  </button>
                )}
              </section>
            )}
          </aside>
        </div>
      </form>
    </>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium">
        {label}
        {children}
      </label>
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
