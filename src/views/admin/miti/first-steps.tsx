'use client';

import { type FormEvent, useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';
import { ListOrdered, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { useApiForm } from '@/lib/forms/use-api-form';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { AdminPageHeader, Panel, PanelHeader } from '@/features/admin/components/panel';
import {
  Checkbox,
  DeleteAction,
  LanguageBadge,
  LanguageFilter,
  LANGUAGES,
  ListRow,
  Thumb,
  useQueryNavigation,
} from '@/features/miti/admin/components';
import { formatDuration } from '@/features/miti/format';
import type { MitiLanguage } from '@/features/miti/types';
import { AdminField, adminInputClass, FormErrors } from '@/features/shop/components/admin-fields';

export type AdminFirstStep = {
  id: number;
  language: MitiLanguage;
  video_id: number | null;
  video: { id: number; title: string; category_title: string | null; thumbnail_url: string | null; duration_seconds: number; is_watchable: boolean } | null;
  title: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
};

type VideoOption = { id: number; title: string; category_title: string; section: string; duration_seconds: number };

/** The onboarding playlist per language: each step points at a published video. */
export default function MitiFirstStepsAdmin({ steps, language }: { steps: AdminFirstStep[]; language: MitiLanguage | null }) {
  const { t } = useTranslation();
  const { navigate } = useQueryNavigation();
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const step = typeof editing === 'number' ? steps.find((item) => item.id === editing) ?? null : null;

  return (
    <>
      <AdminPageHeader
        title={t('miti.admin.firstSteps.title')}
        description={t('miti.admin.firstSteps.description')}
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus aria-hidden="true" size={20} />
            {t('miti.admin.firstSteps.create')}
          </Button>
        }
      />
      <div className="mb-4">
        <LanguageFilter value={language} onChange={(value) => navigate({ language: value })} />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        {steps.length === 0 ? (
          <Panel>
            <EmptyState icon={ListOrdered} title={t('miti.admin.firstSteps.empty')} />
          </Panel>
        ) : (
          <Panel padding="none" as="section" aria-label={t('miti.admin.firstSteps.title')}>
            <ul className="divide-y divide-line">
              {steps.map((item) => (
                <ListRow
                  key={item.id}
                  active={editing === item.id}
                  image={<Thumb src={item.video?.thumbnail_url ?? null} />}
                  title={item.title}
                  meta={
                    item.video
                      ? `${item.video.title} · ${formatDuration(item.video.duration_seconds)} · ${t('miti.admin.sortOrder')}: ${item.sort_order}`
                      : t('miti.firstSteps.videoNotSelected')
                  }
                  badges={
                    <>
                      <LanguageBadge language={item.language} />
                      {item.video && !item.video.is_watchable && (
                        <Badge tone="danger" size="sm">
                          {t('miti.firstSteps.videoUnavailable')}
                        </Badge>
                      )}
                      <Badge tone={item.is_active ? 'success' : 'muted'} size="sm">
                        {item.is_active ? t('miti.admin.active') : t('miti.admin.hidden')}
                      </Badge>
                    </>
                  }
                  onEdit={() => setEditing(item.id)}
                  editLabel={t('commerce.edit')}
                />
              ))}
            </ul>
          </Panel>
        )}
        {editing !== null && (
          <StepForm key={editing} step={step} defaultLanguage={language ?? 'ru'} onClose={() => setEditing(null)} />
        )}
      </div>
    </>
  );
}

function StepForm({ step, defaultLanguage, onClose }: { step: AdminFirstStep | null; defaultLanguage: MitiLanguage; onClose: () => void }) {
  const { t } = useTranslation();
  const router = useRouter();
  const base = '/admin/miti/first-steps';
  const [options, setOptions] = useState<VideoOption[]>([]);
  const form = useApiForm({
    language: step?.language ?? defaultLanguage,
    video_id: step?.video_id ? String(step.video_id) : '',
    title: step?.title ?? '',
    description: step?.description ?? '',
    sort_order: step?.sort_order ?? 0,
    is_active: step?.is_active ?? true,
  });
  const errors = form.errors as Record<string, string | undefined>;

  useEffect(() => {
    let cancelled = false;
    api
      .get<{ videos: VideoOption[] }>(`${base}/video-options`, { language: form.data.language })
      .then(({ videos }) => {
        if (!cancelled) {
          setOptions(videos);
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [form.data.language]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    form.transform((data) => ({ ...data, video_id: Number(data.video_id) }));
    const done = {
      onSuccess: () => {
        router.refresh();
        if (step === null) {
          onClose();
        }
      },
    };
    void (step ? form.patch(`${base}/${step.id}`, done) : form.post(base, done));
  };

  return (
    <Panel as="aside" className="xl:sticky xl:top-24">
      <PanelHeader
        title={step ? t('miti.admin.firstSteps.edit') : t('miti.admin.firstSteps.create')}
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
          <select
            value={form.data.language}
            onChange={(event) => form.setData({ language: event.target.value as MitiLanguage, video_id: '' })}
            className={adminInputClass}
          >
            {LANGUAGES.map((language) => (
              <option key={language} value={language}>
                {t(`miti.languages.${language}`)}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField label={t('miti.admin.firstSteps.video')} error={errors.video_id}>
          <select required value={form.data.video_id} onChange={(event) => form.setData('video_id', event.target.value)} className={adminInputClass}>
            <option value="">—</option>
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.category_title} · {option.title} ({formatDuration(option.duration_seconds)})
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
          <input type="number" min={0} value={form.data.sort_order} onChange={(event) => form.setData('sort_order', Number(event.target.value))} className={adminInputClass} />
        </AdminField>
        <Checkbox checked={form.data.is_active} onChange={(value) => form.setData('is_active', value)}>
          {t('miti.admin.showToPartners')}
        </Checkbox>
        <Button type="submit" block disabled={form.processing}>
          {form.processing ? t('shop.saving') : t('shop.save')}
        </Button>
      </form>
      {step && (
        <div className="mt-6 border-t border-line pt-5">
          <DeleteAction
            url={`${base}/${step.id}`}
            label={t('miti.admin.firstSteps.delete')}
            confirm={t('miti.admin.firstSteps.deleteConfirm')}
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
