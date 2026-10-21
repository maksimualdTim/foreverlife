'use client';

import { type FormEvent, useState } from 'react';

import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { toFormData } from '@/lib/forms/form-data';
import { useApiForm } from '@/lib/forms/use-api-form';

import { Button } from '@/components/ui/button';
import { BackLink } from '@/components/ui/typography';
import {
  AdminPageHeader,
  Panel,
  PanelHeader,
} from '@/features/admin/components/panel';
import {
  AdminField,
  adminInputClass,
  FormErrors,
  ImagePicker,
} from '@/features/shop/components/admin-fields';

import { type AdminCategory, categoryLocales } from './types';

type Props = {
  category: AdminCategory | null;
  saveUrl: string;
  indexUrl: string;
};

/** Create or edit a category: names in three languages, slug, picture, order. */
export default function CategoryForm({ category, saveUrl, indexUrl }: Props) {
  const { t } = useTranslation();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();
  const form = useApiForm({
    slug: category?.slug ?? '',
    translations: category?.translations ?? {
      ru: { name: '' },
      uz: { name: '' },
      kk: { name: '' },
    },
    sort_order: category?.sort_order ?? 50,
    is_active: category?.is_active ?? true,
    image: null as File | null,
    remove_image: false,
  });
  const errors = form.errors as Record<string, string | undefined>;
  const title = category
    ? t('shop.categories.edit')
    : t('shop.categories.create');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    form.transform((data) =>
      toFormData({ ...data, ...(category ? { _method: 'put' } : {}) }),
    );
    void form.post(saveUrl, {
      onSuccess: () => {
        if (category === null) {
          router.push(indexUrl);

          return;
        }

        form.setData({ ...form.data, image: null, remove_image: false });
        router.refresh();
      },
    });
  };

  return (
    <>
      <BackLink href={indexUrl}>{t('shop.categories.back')}</BackLink>
      <AdminPageHeader
        title={category?.name ?? title}
        description={category ? title : undefined}
      />

      <form
        onSubmit={submit}
        className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <div className="min-w-0">
          <FormErrors errors={errors} title={t('shop.categories.fixErrors')} />
          {form.recentlySuccessful && (
            <p
              role="status"
              className="mb-5 rounded-card bg-emerald-50 px-4 py-3 text-[15px] text-emerald-800"
            >
              {t('shop.categories.saved')}
            </p>
          )}
          <Panel as="section" aria-labelledby="category-names">
            <PanelHeader
              id="category-names"
              title={t('shop.categories.name')}
            />
            <div className="grid gap-4 sm:grid-cols-3">
              {categoryLocales.map((locale) => (
                <AdminField
                  key={locale}
                  label={`${t('shop.categories.name')} · ${locale.toUpperCase()}`}
                  error={errors[`translations.${locale}.name`]}
                >
                  <input
                    required
                    maxLength={120}
                    lang={locale}
                    value={form.data.translations[locale].name}
                    aria-invalid={
                      errors[`translations.${locale}.name`] ? true : undefined
                    }
                    onChange={(event) =>
                      form.setData('translations', {
                        ...form.data.translations,
                        [locale]: { name: event.target.value },
                      })
                    }
                    className={adminInputClass}
                  />
                </AdminField>
              ))}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <AdminField
                label={t('shop.categories.slug')}
                error={errors.slug}
                help={t('shop.categories.slugHelp')}
              >
                <input
                  required
                  maxLength={80}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  value={form.data.slug}
                  aria-invalid={errors.slug ? true : undefined}
                  onChange={(event) => form.setData('slug', event.target.value)}
                  className={adminInputClass}
                />
              </AdminField>
              <AdminField
                label={t('shop.categories.sortOrder')}
                error={errors.sort_order}
                help={t('shop.categories.sortOrderHelp')}
              >
                <input
                  type="number"
                  required
                  min={0}
                  max={65535}
                  value={form.data.sort_order}
                  onChange={(event) =>
                    form.setData('sort_order', Number(event.target.value))
                  }
                  className={adminInputClass}
                />
              </AdminField>
            </div>
            <label className="mt-5 flex min-h-11 items-center gap-3 text-[15px] font-bold text-ink">
              <input
                type="checkbox"
                checked={form.data.is_active}
                onChange={(event) =>
                  form.setData('is_active', event.target.checked)
                }
                className="size-5 accent-primary"
              />
              {t('shop.categories.active')}
            </label>
          </Panel>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button type="submit" disabled={form.processing || deleting}>
              {form.processing ? t('shop.saving') : t('shop.save')}
            </Button>
          </div>
        </div>

        <aside className="flex flex-col gap-6">
          <Panel>
            <ImagePicker
              label={t('shop.categories.image')}
              help={t('shop.categories.imageHelp')}
              error={errors.image}
              aspect="aspect-[16/11]"
              previous={
                form.data.remove_image ? null : (category?.image_url ?? null)
              }
              file={form.data.image}
              onChange={(image) =>
                form.setData({ ...form.data, image, remove_image: false })
              }
              onRemove={() =>
                form.setData({ ...form.data, image: null, remove_image: true })
              }
            />
          </Panel>
          {category && (
            <Panel>
              {category.products_count > 0 ? (
                <p className="text-sm text-muted">
                  {t('shop.categories.deleteBlocked')}
                </p>
              ) : confirmDelete ? (
                <>
                  <p className="text-[15px] text-ink">
                    {t('shop.categories.deleteConfirm')}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={deleting}
                      onClick={() => {
                        setDeleting(true);
                        api
                          .delete(saveUrl)
                          .then(() => router.push(indexUrl))
                          .catch(() => setDeleting(false));
                      }}
                    >
                      {t('shop.categories.delete')}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmDelete(false)}
                    >
                      {t('shop.cancel')}
                    </Button>
                  </div>
                </>
              ) : (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmDelete(true)}
                >
                  {t('shop.categories.delete')}
                </Button>
              )}
              {errors.category && (
                <p role="alert" className="mt-2 text-sm text-red-700">
                  {errors.category}
                </p>
              )}
            </Panel>
          )}
        </aside>
      </form>
    </>
  );
}
