'use client';

import { type FormEvent, useState } from 'react';

import { useRouter } from 'next/navigation';
import { FolderPlus, Layers } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { toFormData } from '@/lib/forms/form-data';
import { useApiForm } from '@/lib/forms/use-api-form';

import Link from '@/components/link';
import { Button, buttonClass } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { AdminPageHeader, Panel, PanelHeader } from '@/features/admin/components/panel';
import {
  Checkbox,
  DeleteAction,
  LanguageBadge,
  LanguageFilter,
  LANGUAGES,
  ListRow,
  PublishBadge,
  RankSelect,
  Thumb,
  TranslationsEditor,
  useQueryNavigation,
} from '@/features/miti/admin/components';
import { formatDuration } from '@/features/miti/format';
import type { MitiLanguage, MitiSection, RankCode, TranslationVersion } from '@/features/miti/types';
import {
  AdminField,
  adminInputClass,
  FormErrors,
  ImagePicker,
} from '@/features/shop/components/admin-fields';

export type AdminVideoCategory = {
  id: number;
  section: MitiSection;
  language: MitiLanguage;
  title: string;
  description: string | null;
  preview_url: string | null;
  required_rank: number;
  required_rank_code: RankCode;
  sort_order: number;
  is_published: boolean;
  videos_count: number;
  ready_videos_count: number;
  total_duration_seconds: number;
  translations: TranslationVersion[];
};

type Props = {
  section: MitiSection;
  categories: AdminVideoCategory[];
  language: MitiLanguage | null;
};

/** Lesson sections or media categories, one language version per row. */
export default function MitiCategoriesAdmin({ section, categories, language }: Props) {
  const { t } = useTranslation();
  const { navigate } = useQueryNavigation();
  const [editing, setEditing] = useState<AdminVideoCategory | 'new' | null>(null);
  const current = editing === 'new' || editing === null ? editing : categories.find((item) => item.id === editing.id) ?? null;
  const base = `/admin/miti/${section}/categories`;

  return (
    <>
      <AdminPageHeader
        title={t(`miti.admin.${section}.categoriesTitle`)}
        description={t(`miti.admin.${section}.categoriesDescription`)}
        actions={
          <>
            <Link href={`/office/admin/miti/${section}/videos`} className={buttonClass({ variant: 'secondary' })}>
              {t(`miti.admin.${section}.videosTitle`)}
            </Link>
            <Button onClick={() => setEditing('new')}>
              <FolderPlus aria-hidden="true" size={20} />
              {t('miti.admin.createCategory')}
            </Button>
          </>
        }
      />

      <div className="mb-4">
        <LanguageFilter value={language} onChange={(value) => navigate({ language: value })} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        {categories.length === 0 ? (
          <Panel>
            <EmptyState icon={Layers} title={t('miti.admin.emptyCategories')} />
          </Panel>
        ) : (
          <Panel padding="none" as="section" aria-label={t(`miti.admin.${section}.categoriesTitle`)}>
            <ul className="divide-y divide-line">
              {categories.map((category) => (
                <ListRow
                  key={category.id}
                  active={current !== null && current !== 'new' && current.id === category.id}
                  image={<Thumb src={category.preview_url} />}
                  title={category.title}
                  meta={`${t('miti.admin.videosCount', { count: category.ready_videos_count })} · ${formatDuration(category.total_duration_seconds)} · ${t('miti.admin.sortOrder')}: ${category.sort_order}`}
                  badges={
                    <>
                      {category.translations.map((version) => (
                        <LanguageBadge key={version.id} language={version.language} />
                      ))}
                      {category.required_rank >= 0 && (
                        <span className="text-xs font-bold text-muted">
                          {t('miti.admin.fromRank', { rank: t(`office.status.ranks.${category.required_rank_code}`) })}
                        </span>
                      )}
                      <PublishBadge published={category.is_published} />
                    </>
                  }
                  onEdit={() => setEditing(category)}
                  editLabel={t('commerce.edit')}
                />
              ))}
            </ul>
          </Panel>
        )}

        {current !== null && (
          <CategoryForm
            key={current === 'new' ? 'new' : `${current.id}-${current.translations.length}`}
            base={base}
            category={current === 'new' ? null : current}
            candidates={categories.flatMap((item) =>
              item.translations.length === 1 ? [{ id: item.id, language: item.language, title: item.title }] : [],
            )}
            onClose={() => setEditing(null)}
          />
        )}
      </div>
    </>
  );
}

function CategoryForm({
  base,
  category,
  candidates,
  onClose,
}: {
  base: string;
  category: AdminVideoCategory | null;
  candidates: TranslationVersion[];
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const form = useApiForm({
    language: category?.language ?? ('ru' as MitiLanguage),
    title: category?.title ?? '',
    description: category?.description ?? '',
    required_rank: category?.required_rank ?? -1,
    sort_order: category?.sort_order ?? 0,
    is_published: category?.is_published ?? false,
    preview: null as File | null,
    remove_preview: false,
  });
  const errors = form.errors as Record<string, string | undefined>;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    form.transform((data) => toFormData(data));
    void form.post(category ? `${base}/${category.id}` : base, {
      onSuccess: () => {
        router.refresh();
        if (category === null) {
          onClose();
        } else {
          form.setData({ preview: null, remove_preview: false });
        }
      },
    });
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
        {form.recentlySuccessful && (
          <p role="status" className="rounded-card bg-emerald-50 px-4 py-3 text-[15px] text-emerald-800">
            {t('miti.admin.saved')}
          </p>
        )}
        <AdminField label={t('miti.admin.language')} error={errors.language}>
          <select
            value={form.data.language}
            onChange={(event) => form.setData('language', event.target.value)}
            className={adminInputClass}
          >
            {LANGUAGES.map((language) => (
              <option key={language} value={language}>
                {t(`miti.languages.${language}`)}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField label={t('miti.admin.title')} error={errors.title}>
          <input
            required
            maxLength={255}
            value={form.data.title}
            onChange={(event) => form.setData('title', event.target.value)}
            className={adminInputClass}
          />
        </AdminField>
        <AdminField label={t('miti.admin.description')} error={errors.description}>
          <textarea
            rows={3}
            maxLength={5000}
            value={form.data.description}
            onChange={(event) => form.setData('description', event.target.value)}
            className={adminInputClass}
          />
        </AdminField>
        <div className="grid gap-4 sm:grid-cols-2">
          <RankSelect
            label={t('miti.admin.requiredRank')}
            value={form.data.required_rank}
            onChange={(value) => form.setData('required_rank', value ?? -1)}
          />
          <AdminField label={t('miti.admin.sortOrder')} error={errors.sort_order}>
            <input
              type="number"
              value={form.data.sort_order}
              onChange={(event) => form.setData('sort_order', Number(event.target.value))}
              className={adminInputClass}
            />
          </AdminField>
        </div>
        <Checkbox checked={form.data.is_published} onChange={(value) => form.setData('is_published', value)}>
          {t('miti.admin.publish')}
        </Checkbox>
        <ImagePicker
          label={t('miti.admin.preview')}
          help={t('miti.admin.previewHelp')}
          error={errors.preview}
          aspect="aspect-video"
          previous={form.data.remove_preview ? null : (category?.preview_url ?? null)}
          file={form.data.preview}
          onChange={(preview) => form.setData({ preview, remove_preview: false })}
          onRemove={() => form.setData({ preview: null, remove_preview: true })}
        />
        <Button type="submit" block disabled={form.processing}>
          {form.processing ? t('shop.saving') : t('shop.save')}
        </Button>
      </form>

      {category && (
        <div className="mt-6 space-y-5 border-t border-line pt-5">
          <TranslationsEditor
            baseUrl={`${base}/${category.id}`}
            versions={category.translations}
            candidates={candidates}
            currentId={category.id}
            onChanged={() => router.refresh()}
          />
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
