'use client';

import { type FormEvent, useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';
import { Film, RefreshCw, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { toFormData } from '@/lib/forms/form-data';
import { useApiForm } from '@/lib/forms/use-api-form';

import Link from '@/components/link';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button, buttonClass } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { AdminPageHeader, Panel, PanelHeader } from '@/features/admin/components/panel';
import {
  AdminSearch,
  Checkbox,
  DeleteAction,
  firstError,
  LanguageBadge,
  LanguageFilter,
  ListRow,
  PagerFor,
  PublishBadge,
  Thumb,
  TranslationsEditor,
  useQueryNavigation,
} from '@/features/miti/admin/components';
import { type UploadCredentials, uploadToBunny } from '@/features/miti/admin/tus-upload';
import { formatDuration } from '@/features/miti/format';
import type { MitiLanguage, MitiSection, Paginated, TranslationVersion } from '@/features/miti/types';
import {
  AdminField,
  adminInputClass,
  FormErrors,
  ImagePicker,
} from '@/features/shop/components/admin-fields';

import type { AdminVideoCategory } from './categories';

export type AdminVideo = {
  id: number;
  category_id: number;
  category_title: string | null;
  section: MitiSection;
  language: MitiLanguage;
  translation_group: string;
  bunny_video_id: string;
  title: string;
  description: string | null;
  duration_seconds: number;
  sort_order: number;
  status: 'created' | 'uploading' | 'processing' | 'ready' | 'failed';
  is_published: boolean;
  thumbnail_url: string | null;
  preview_url: string | null;
  has_custom_preview: boolean;
  translations?: TranslationVersion[];
};

type Filters = {
  category_id: string | null;
  status: string | null;
  language: MitiLanguage | null;
  search: string | null;
};

const statusTone: Record<AdminVideo['status'], BadgeTone> = {
  created: 'muted',
  uploading: 'gold',
  processing: 'gold',
  ready: 'success',
  failed: 'danger',
};

/** Videos of one section; uploads go from the browser straight to Bunny Stream. */
export default function MitiVideosAdmin({
  section,
  videos,
  categories,
  filters,
}: {
  section: MitiSection;
  videos: Paginated<AdminVideo>;
  categories: AdminVideoCategory[];
  filters: Filters;
}) {
  const { t } = useTranslation();
  const { navigate } = useQueryNavigation();
  const [panel, setPanel] = useState<'upload' | number | null>(null);
  const base = `/admin/miti/${section}/videos`;
  const encoding = videos.data.some((video) => video.status !== 'ready' && video.status !== 'failed');
  const router = useRouter();

  // Keep encoding statuses fresh while Bunny processes uploads.
  useEffect(() => {
    if (!encoding) {
      return;
    }
    const timer = window.setInterval(() => router.refresh(), 15000);

    return () => window.clearInterval(timer);
  }, [encoding, router]);

  return (
    <>
      <AdminPageHeader
        title={t(`miti.admin.${section}.videosTitle`)}
        description={t('miti.admin.videosDescription')}
        actions={
          <>
            <Link href={`/office/admin/miti/${section}`} className={buttonClass({ variant: 'secondary' })}>
              {t(`miti.admin.${section}.categoriesTitle`)}
            </Link>
            <Button onClick={() => setPanel('upload')} disabled={categories.length === 0}>
              <Upload aria-hidden="true" size={20} />
              {t('miti.admin.uploadVideo')}
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <LanguageFilter value={filters.language} onChange={(value) => navigate({ language: value })} />
        <select
          aria-label={t('miti.admin.category')}
          value={filters.category_id ?? ''}
          onChange={(event) => navigate({ category_id: event.target.value || null })}
          className={adminInputClass + ' mt-0 max-w-xs'}
        >
          <option value="">{t('miti.admin.allCategories')}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.language.toUpperCase()} · {category.title}
            </option>
          ))}
        </select>
        <select
          aria-label={t('miti.admin.status')}
          value={filters.status ?? ''}
          onChange={(event) => navigate({ status: event.target.value || null })}
          className={adminInputClass + ' mt-0 max-w-[12rem]'}
        >
          <option value="">{t('miti.admin.allStatuses')}</option>
          {(['ready', 'processing', 'uploading', 'created', 'failed'] as const).map((status) => (
            <option key={status} value={status}>
              {t(`miti.admin.statuses.${status}`)}
            </option>
          ))}
        </select>
        <AdminSearch
          label={t('miti.admin.search')}
          value={filters.search}
          onSearch={(value) => navigate({ search: value || null })}
        />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="min-w-0">
          {videos.data.length === 0 ? (
            <Panel>
              <EmptyState icon={Film} title={t('miti.admin.emptyVideos')} />
            </Panel>
          ) : (
            <Panel padding="none" as="section" aria-label={t(`miti.admin.${section}.videosTitle`)}>
              <ul className="divide-y divide-line">
                {videos.data.map((video) => (
                  <ListRow
                    key={video.id}
                    active={panel === video.id}
                    image={<Thumb src={video.preview_url} />}
                    title={video.title}
                    meta={`${video.category_title ?? '—'} · ${formatDuration(video.duration_seconds)} · ${t('miti.admin.sortOrder')}: ${video.sort_order}`}
                    badges={
                      <>
                        <LanguageBadge language={video.language} />
                        <Badge tone={statusTone[video.status]} size="sm">
                          {t(`miti.admin.statuses.${video.status}`)}
                        </Badge>
                        <PublishBadge published={video.is_published} />
                      </>
                    }
                    onEdit={() => setPanel(video.id)}
                    editLabel={t('commerce.edit')}
                  />
                ))}
              </ul>
            </Panel>
          )}
          <PagerFor page={videos} />
        </div>

        {panel === 'upload' && (
          <UploadPanel base={base} categories={categories} defaultCategory={filters.category_id} onClose={() => setPanel(null)} />
        )}
        {typeof panel === 'number' && (
          <VideoPanel key={panel} base={base} videoId={panel} categories={categories} onClose={() => setPanel(null)} />
        )}
      </div>
    </>
  );
}

function UploadPanel({
  base,
  categories,
  defaultCategory,
  onClose,
}: {
  base: string;
  categories: AdminVideoCategory[];
  defaultCategory: string | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const form = useApiForm({
    category_id: defaultCategory ?? String(categories[0]?.id ?? ''),
    title: '',
    description: '',
    sort_order: 0,
    is_published: true,
  });
  const errors = form.errors as Record<string, string | undefined>;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (file === null) {
      form.setError('file', t('miti.admin.chooseFile'));

      return;
    }
    setMessage(null);
    form.transform((data) => ({ ...data, category_id: Number(data.category_id) }));
    void form.post<{ upload: UploadCredentials; video: AdminVideo }>(`${base}/upload-session`, {
      onSuccess: async (session) => {
        try {
          setProgress(0);
          await uploadToBunny(file, session.upload, form.data.title, setProgress);
          await api.post(`${base}/${session.video.id}/sync`).catch(() => undefined);
          setMessage(t('miti.admin.uploaded'));
          setFile(null);
          form.reset('title', 'description');
          router.refresh();
        } catch (reason) {
          form.setError('file', `${t('miti.admin.uploadFailed')} ${firstError(reason)}`);
        } finally {
          setProgress(null);
        }
      },
    });
  };

  const busy = form.processing || progress !== null;

  return (
    <Panel as="aside" className="xl:sticky xl:top-24">
      <PanelHeader
        title={t('miti.admin.uploadVideo')}
        description={t('miti.admin.uploadHelp')}
        actions={
          <Button variant="ghost" size="sm" onClick={onClose} disabled={busy}>
            {t('miti.admin.close')}
          </Button>
        }
      />
      <form onSubmit={submit} className="space-y-4">
        <FormErrors errors={errors} />
        {message && (
          <p role="status" className="rounded-card bg-emerald-50 px-4 py-3 text-[15px] text-emerald-800">
            {message}
          </p>
        )}
        <AdminField label={t('miti.admin.category')} error={errors.category_id}>
          <select
            required
            value={form.data.category_id}
            onChange={(event) => form.setData('category_id', event.target.value)}
            className={adminInputClass}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.language.toUpperCase()} · {category.title}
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
            value={form.data.description}
            onChange={(event) => form.setData('description', event.target.value)}
            className={adminInputClass}
          />
        </AdminField>
        <AdminField label={t('miti.admin.sortOrder')} error={errors.sort_order}>
          <input
            type="number"
            value={form.data.sort_order}
            onChange={(event) => form.setData('sort_order', Number(event.target.value))}
            className={adminInputClass}
          />
        </AdminField>
        <Checkbox checked={form.data.is_published} onChange={(value) => form.setData('is_published', value)}>
          {t('miti.admin.publishWhenReady')}
        </Checkbox>
        <AdminField label={t('miti.admin.videoFile')} error={errors.file}>
          <input
            type="file"
            accept="video/*"
            disabled={busy}
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            className="mt-2 block w-full text-[15px]"
          />
        </AdminField>
        {progress !== null && (
          <div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="h-2 overflow-hidden rounded-full bg-lavender-soft"
            >
              <div className="h-full bg-primary transition-[width]" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-1 text-sm text-muted">{t('miti.admin.uploading', { progress })}</p>
          </div>
        )}
        <Button type="submit" block disabled={busy}>
          <Upload aria-hidden="true" size={18} />
          {busy ? t('miti.admin.uploadingShort') : t('miti.admin.startUpload')}
        </Button>
      </form>
    </Panel>
  );
}

function VideoPanel({
  base,
  videoId,
  categories,
  onClose,
}: {
  base: string;
  videoId: number;
  categories: AdminVideoCategory[];
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const [video, setVideo] = useState<AdminVideo | null>(null);
  const [candidates, setCandidates] = useState<TranslationVersion[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const load = () => {
    api
      .get<{ video: AdminVideo }>(`${base}/${videoId}`)
      .then(({ video: loaded }) => {
        setVideo(loaded);
        const linkedCategories =
          categories.find((category) => category.id === loaded.category_id)?.translations.filter((version) => version.id !== loaded.category_id) ?? [];
        return Promise.all(
          linkedCategories.map((category) =>
            api.get<{ videos: Paginated<AdminVideo> }>(base, { category_id: category.id }).then(({ videos }) => videos.data),
          ),
        );
      })
      .then((lists) => {
        const all = lists.flat();
        const groups = new Map<string, number>();
        for (const item of all) groups.set(item.translation_group, (groups.get(item.translation_group) ?? 0) + 1);
        setCandidates(
          all
            .filter((item) => groups.get(item.translation_group) === 1)
            .map((item) => ({ id: item.id, language: item.language, title: item.title })),
        );
      })
      .catch((reason: unknown) => setError(firstError(reason)));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [videoId]);

  if (video === null) {
    return (
      <Panel as="aside">
        <p className="text-muted">{error ?? t('miti.admin.loading')}</p>
      </Panel>
    );
  }

  return (
    <Panel as="aside" className="xl:sticky xl:top-24">
      <PanelHeader
        title={t('miti.admin.editVideo')}
        description={`Bunny ID: ${video.bunny_video_id}`}
        actions={
          <Button variant="ghost" size="sm" onClick={onClose}>
            {t('miti.admin.close')}
          </Button>
        }
      />
      <VideoForm
        key={`${video.id}-${video.title}-${video.category_id}`}
        base={base}
        video={video}
        categories={categories.filter((category) => category.section === video.section)}
        onSaved={() => {
          load();
          router.refresh();
        }}
      />
      <div className="mt-6 space-y-5 border-t border-line pt-5">
        <Button
          variant="secondary"
          size="sm"
          disabled={syncing}
          onClick={() => {
            setSyncing(true);
            api
              .post(`${base}/${video.id}/sync`)
              .then(() => {
                load();
                router.refresh();
              })
              .catch((reason: unknown) => setError(firstError(reason)))
              .finally(() => setSyncing(false));
          }}
        >
          <RefreshCw aria-hidden="true" size={16} />
          {t('miti.admin.syncStatus')}
        </Button>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <TranslationsEditor
          baseUrl={`${base}/${video.id}`}
          versions={video.translations ?? []}
          candidates={candidates}
          currentId={video.id}
          onChanged={() => {
            load();
            router.refresh();
          }}
        />
        <DeleteAction
          url={`${base}/${video.id}`}
          label={t('miti.admin.deleteVideo')}
          confirm={t('miti.admin.deleteVideoConfirm')}
          onDeleted={() => {
            onClose();
            router.refresh();
          }}
        />
      </div>
    </Panel>
  );
}

function VideoForm({
  base,
  video,
  categories,
  onSaved,
}: {
  base: string;
  video: AdminVideo;
  categories: AdminVideoCategory[];
  onSaved: () => void;
}) {
  const { t } = useTranslation();
  const form = useApiForm({
    category_id: String(video.category_id),
    title: video.title,
    description: video.description ?? '',
    sort_order: video.sort_order,
    is_published: video.is_published,
    preview: null as File | null,
    remove_preview: false,
  });
  const errors = form.errors as Record<string, string | undefined>;

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        form.transform((data) => toFormData(data));
        void form.post(`${base}/${video.id}`, { onSuccess: onSaved });
      }}
    >
      <FormErrors errors={errors} />
      {form.recentlySuccessful && (
        <p role="status" className="rounded-card bg-emerald-50 px-4 py-3 text-[15px] text-emerald-800">
          {t('miti.admin.saved')}
        </p>
      )}
      <AdminField label={t('miti.admin.category')} error={errors.category_id}>
        <select
          value={form.data.category_id}
          onChange={(event) => form.setData('category_id', event.target.value)}
          className={adminInputClass}
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.language.toUpperCase()} · {category.title}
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
          value={form.data.description}
          onChange={(event) => form.setData('description', event.target.value)}
          className={adminInputClass}
        />
      </AdminField>
      <AdminField label={t('miti.admin.sortOrder')} error={errors.sort_order}>
        <input
          type="number"
          value={form.data.sort_order}
          onChange={(event) => form.setData('sort_order', Number(event.target.value))}
          className={adminInputClass}
        />
      </AdminField>
      <Checkbox checked={form.data.is_published} onChange={(value) => form.setData('is_published', value)}>
        {t('miti.admin.publish')}
      </Checkbox>
      <ImagePicker
        label={t('miti.admin.preview')}
        help={t('miti.admin.videoPreviewHelp')}
        error={errors.preview}
        aspect="aspect-video"
        previous={form.data.remove_preview || !video.has_custom_preview ? null : video.preview_url}
        file={form.data.preview}
        onChange={(preview) => form.setData({ preview, remove_preview: false })}
        onRemove={() => form.setData({ preview: null, remove_preview: true })}
      />
      <Button type="submit" block disabled={form.processing}>
        {form.processing ? t('shop.saving') : t('shop.save')}
      </Button>
    </form>
  );
}
