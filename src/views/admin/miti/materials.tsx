'use client';

import { type FormEvent, useState } from 'react';

import { useRouter } from 'next/navigation';
import { Download, FileText, FolderPlus, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { apiUrl } from '@/lib/api/client';
import { toFormData } from '@/lib/forms/form-data';
import { useApiForm } from '@/lib/forms/use-api-form';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { AdminPageHeader, Panel, PanelHeader } from '@/features/admin/components/panel';
import {
  Checkbox,
  DeleteAction,
  LanguageBadge,
  LANGUAGES,
  ListRow,
  PagerFor,
  PublishBadge,
  RankSelect,
  TranslationsEditor,
  useQueryNavigation,
} from '@/features/miti/admin/components';
import { formatFileSize } from '@/features/miti/format';
import type { MitiLanguage, Paginated, RankCode, TranslationVersion } from '@/features/miti/types';
import { AdminField, adminInputClass, FormErrors } from '@/features/shop/components/admin-fields';

export type AdminMaterialCategory = {
  id: number;
  language: MitiLanguage;
  title: string;
  description: string | null;
  required_rank: number;
  required_rank_code: RankCode;
  sort_order: number;
  is_published: boolean;
  materials_count: number;
  translations: TranslationVersion[];
};

export type AdminMaterial = {
  id: number;
  category_id: number;
  category_title: string | null;
  language: MitiLanguage | null;
  title: string;
  description: string | null;
  original_filename: string;
  file_extension: string;
  mime_type: string;
  file_size: number;
  disk: string;
  sort_order: number;
  is_published: boolean;
};

type Editing = { kind: 'category'; id: number | null } | { kind: 'material'; id: number | null } | null;

/** Material categories (with the rank that opens them) and their files. */
export default function MitiMaterialsAdmin({
  categories,
  materials,
  categoryId,
}: {
  categories: AdminMaterialCategory[];
  materials: Paginated<AdminMaterial>;
  categoryId: number | null;
}) {
  const { t } = useTranslation();
  const { navigate } = useQueryNavigation();
  const [editing, setEditing] = useState<Editing>(null);
  const units: [string, string, string, string] = [t('miti.units.b'), t('miti.units.kb'), t('miti.units.mb'), t('miti.units.gb')];
  const category = editing?.kind === 'category' && editing.id !== null ? categories.find((item) => item.id === editing.id) ?? null : null;
  const material = editing?.kind === 'material' && editing.id !== null ? materials.data.find((item) => item.id === editing.id) ?? null : null;

  return (
    <>
      <AdminPageHeader
        title={t('miti.admin.materials.title')}
        description={t('miti.admin.materials.description')}
        actions={
          <>
            <Button variant="secondary" onClick={() => setEditing({ kind: 'category', id: null })}>
              <FolderPlus aria-hidden="true" size={20} />
              {t('miti.admin.createCategory')}
            </Button>
            <Button onClick={() => setEditing({ kind: 'material', id: null })} disabled={categories.length === 0}>
              <Upload aria-hidden="true" size={20} />
              {t('miti.admin.materials.upload')}
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="min-w-0 space-y-6">
          <Panel padding="none" as="section" aria-labelledby="material-categories">
            <h2 id="material-categories" className="px-5 pt-5 text-lg font-bold text-ink">
              {t('miti.admin.materials.categories')}
            </h2>
            {categories.length === 0 ? (
              <EmptyState icon={FileText} title={t('miti.admin.emptyCategories')} />
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {categories.map((item) => (
                  <ListRow
                    key={item.id}
                    active={categoryId === item.id}
                    title={
                      <button type="button" className="text-left hover:text-primary" onClick={() => navigate({ category_id: categoryId === item.id ? null : item.id })}>
                        {item.title}
                      </button>
                    }
                    meta={`${t('miti.admin.materials.filesCount', { count: item.materials_count })} · ${
                      item.required_rank >= 0 ? t('miti.admin.fromRank', { rank: t(`office.status.ranks.${item.required_rank_code}`) }) : t('miti.admin.rankAny')
                    }`}
                    badges={
                      <>
                        {item.translations.map((version) => (
                          <LanguageBadge key={version.id} language={version.language} />
                        ))}
                        <PublishBadge published={item.is_published} />
                      </>
                    }
                    onEdit={() => setEditing({ kind: 'category', id: item.id })}
                    editLabel={t('commerce.edit')}
                  />
                ))}
              </ul>
            )}
          </Panel>

          <Panel padding="none" as="section" aria-labelledby="material-files">
            <h2 id="material-files" className="px-5 pt-5 text-lg font-bold text-ink">
              {categoryId === null
                ? t('miti.admin.materials.allFiles')
                : categories.find((item) => item.id === categoryId)?.title}
            </h2>
            {materials.data.length === 0 ? (
              <EmptyState icon={FileText} title={t('miti.admin.materials.empty')} />
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {materials.data.map((item) => (
                  <ListRow
                    key={item.id}
                    title={item.title}
                    meta={`${item.original_filename} · ${formatFileSize(item.file_size, units)} · ${item.category_title ?? ''}`}
                    badges={
                      <>
                        {item.language && <LanguageBadge language={item.language} />}
                        <PublishBadge published={item.is_published} />
                        <a
                          href={apiUrl(`/admin/miti/materials/${item.id}/download`)}
                          className="inline-flex size-10 items-center justify-center rounded-control text-primary hover:bg-lavender-soft"
                        >
                          <Download aria-hidden="true" size={18} />
                          <span className="sr-only">{t('miti.materials.download')}</span>
                        </a>
                      </>
                    }
                    onEdit={() => setEditing({ kind: 'material', id: item.id })}
                    editLabel={t('commerce.edit')}
                  />
                ))}
              </ul>
            )}
          </Panel>
          <PagerFor page={materials} />
        </div>

        {editing?.kind === 'category' && (
          <CategoryForm
            key={category?.id ?? 'new'}
            category={category}
            candidates={categories.flatMap((item) => (item.translations.length === 1 ? [{ id: item.id, language: item.language, title: item.title }] : []))}
            onClose={() => setEditing(null)}
          />
        )}
        {editing?.kind === 'material' && (
          <MaterialForm
            key={material?.id ?? 'new'}
            material={material}
            categories={categories}
            defaultCategory={categoryId}
            onClose={() => setEditing(null)}
          />
        )}
      </div>
    </>
  );
}

function CategoryForm({
  category,
  candidates,
  onClose,
}: {
  category: AdminMaterialCategory | null;
  candidates: TranslationVersion[];
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const base = '/admin/miti/material-categories';
  const form = useApiForm({
    language: category?.language ?? ('ru' as MitiLanguage),
    title: category?.title ?? '',
    description: category?.description ?? '',
    required_rank: category?.required_rank ?? -1,
    sort_order: category?.sort_order ?? 0,
    is_published: category?.is_published ?? false,
  });
  const errors = form.errors as Record<string, string | undefined>;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const done = {
      onSuccess: () => {
        router.refresh();
        if (category === null) {
          onClose();
        }
      },
    };
    void (category ? form.patch(`${base}/${category.id}`, done) : form.post(base, done));
  };

  return (
    <Panel as="aside" className="xl:sticky xl:top-24">
      <PanelHeader
        title={category ? t('miti.admin.editCategory') : t('miti.admin.createCategory')}
        actions={
          <Button variant="ghost" size="sm" onClick={onClose}>
            {t('miti.admin.close')}
          </Button>
        }
      />
      <form onSubmit={submit} className="space-y-4">
        <FormErrors errors={errors} />
        {form.recentlySuccessful && <p role="status" className="rounded-card bg-emerald-50 px-4 py-3 text-[15px] text-emerald-800">{t('miti.admin.saved')}</p>}
        <AdminField label={t('miti.admin.language')} error={errors.language}>
          <select value={form.data.language} onChange={(event) => form.setData('language', event.target.value)} className={adminInputClass}>
            {LANGUAGES.map((language) => (
              <option key={language} value={language}>
                {t(`miti.languages.${language}`)}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField label={t('miti.admin.title')} error={errors.title}>
          <input required maxLength={255} value={form.data.title} onChange={(event) => form.setData('title', event.target.value)} className={adminInputClass} />
        </AdminField>
        <AdminField label={t('miti.admin.description')} error={errors.description}>
          <textarea rows={3} value={form.data.description} onChange={(event) => form.setData('description', event.target.value)} className={adminInputClass} />
        </AdminField>
        <div className="grid gap-4 sm:grid-cols-2">
          <RankSelect label={t('miti.admin.requiredRank')} value={form.data.required_rank} onChange={(value) => form.setData('required_rank', value ?? -1)} />
          <AdminField label={t('miti.admin.sortOrder')} error={errors.sort_order}>
            <input type="number" value={form.data.sort_order} onChange={(event) => form.setData('sort_order', Number(event.target.value))} className={adminInputClass} />
          </AdminField>
        </div>
        <p className="text-sm text-muted">{t('miti.admin.materials.lockedHidden')}</p>
        <Checkbox checked={form.data.is_published} onChange={(value) => form.setData('is_published', value)}>
          {t('miti.admin.publish')}
        </Checkbox>
        <Button type="submit" block disabled={form.processing}>
          {form.processing ? t('shop.saving') : t('shop.save')}
        </Button>
      </form>
      {category && (
        <div className="mt-6 space-y-5 border-t border-line pt-5">
          <TranslationsEditor baseUrl={`${base}/${category.id}`} versions={category.translations} candidates={candidates} currentId={category.id} onChanged={() => router.refresh()} />
          <DeleteAction
            url={`${base}/${category.id}`}
            label={t('miti.admin.deleteCategory')}
            confirm={t('miti.admin.deleteCategoryConfirm')}
            onDeleted={() => {
              onClose();
              router.refresh();
            }}
          />
        </div>
      )}
    </Panel>
  );
}

function MaterialForm({
  material,
  categories,
  defaultCategory,
  onClose,
}: {
  material: AdminMaterial | null;
  categories: AdminMaterialCategory[];
  defaultCategory: number | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const base = '/admin/miti/materials';
  const form = useApiForm({
    category_id: String(material?.category_id ?? defaultCategory ?? categories[0]?.id ?? ''),
    title: material?.title ?? '',
    description: material?.description ?? '',
    sort_order: material?.sort_order ?? 0,
    is_published: material?.is_published ?? true,
    file: null as File | null,
  });
  const errors = form.errors as Record<string, string | undefined>;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    form.transform(({ file, ...data }) => toFormData(file === null ? data : { ...data, file }));
    void form.post(material ? `${base}/${material.id}` : base, {
      onSuccess: () => {
        router.refresh();
        if (material === null) {
          onClose();
        }
      },
    });
  };

  return (
    <Panel as="aside" className="xl:sticky xl:top-24">
      <PanelHeader
        title={material ? t('miti.admin.materials.edit') : t('miti.admin.materials.upload')}
        actions={
          <Button variant="ghost" size="sm" onClick={onClose} disabled={form.processing}>
            {t('miti.admin.close')}
          </Button>
        }
      />
      <form onSubmit={submit} className="space-y-4">
        <FormErrors errors={errors} />
        {form.recentlySuccessful && <p role="status" className="rounded-card bg-emerald-50 px-4 py-3 text-[15px] text-emerald-800">{t('miti.admin.saved')}</p>}
        <AdminField label={t('miti.admin.category')} error={errors.category_id}>
          <select required value={form.data.category_id} onChange={(event) => form.setData('category_id', event.target.value)} className={adminInputClass}>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.language.toUpperCase()} · {item.title}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField label={t('miti.admin.title')} error={errors.title}>
          <input required maxLength={255} value={form.data.title} onChange={(event) => form.setData('title', event.target.value)} className={adminInputClass} />
        </AdminField>
        <AdminField label={t('miti.admin.description')} error={errors.description}>
          <textarea rows={3} value={form.data.description} onChange={(event) => form.setData('description', event.target.value)} className={adminInputClass} />
        </AdminField>
        <AdminField label={t('miti.admin.sortOrder')} error={errors.sort_order}>
          <input type="number" value={form.data.sort_order} onChange={(event) => form.setData('sort_order', Number(event.target.value))} className={adminInputClass} />
        </AdminField>
        <Checkbox checked={form.data.is_published} onChange={(value) => form.setData('is_published', value)}>
          {t('miti.admin.publish')}
        </Checkbox>
        <AdminField
          label={material ? t('miti.admin.materials.replaceFile') : t('miti.admin.materials.file')}
          error={errors.file}
          help={material ? material.original_filename : undefined}
        >
          <input
            type="file"
            required={material === null}
            onChange={(event) => form.setData('file', event.target.files?.[0] ?? null)}
            className="mt-2 block w-full text-[15px]"
          />
        </AdminField>
        {form.progress !== null && <p className="text-sm text-muted">{t('miti.admin.uploading', { progress: form.progress })}</p>}
        <Button type="submit" block disabled={form.processing}>
          {form.processing ? t('shop.saving') : t('shop.save')}
        </Button>
      </form>
      {material && (
        <div className="mt-6 border-t border-line pt-5">
          <DeleteAction
            url={`${base}/${material.id}`}
            label={t('miti.admin.materials.delete')}
            confirm={t('miti.admin.materials.deleteConfirm')}
            onDeleted={() => {
              onClose();
              router.refresh();
            }}
          />
        </div>
      )}
    </Panel>
  );
}
