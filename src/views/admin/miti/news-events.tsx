'use client';

import { type FormEvent, useState } from 'react';

import { useRouter } from 'next/navigation';
import { CalendarDays, Newspaper, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { toFormData } from '@/lib/forms/form-data';
import { useApiForm } from '@/lib/forms/use-api-form';

import { RichTextEditor } from '@/components/rich-text-editor';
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
  PagerFor,
  Thumb,
  useQueryNavigation,
} from '@/features/miti/admin/components';
import type { MitiLanguage, Paginated } from '@/features/miti/types';
import { AdminField, adminInputClass, FormErrors, ImagePicker } from '@/features/shop/components/admin-fields';

export type AdminNews = {
  id: number;
  language: MitiLanguage;
  title: string;
  content: string;
  preview_url: string | null;
  is_active: boolean;
  author: string | null;
  created_at: string;
};

export type AdminEvent = {
  id: number;
  language: MitiLanguage;
  title: string;
  event_type: 'online' | 'offline';
  starts_at: string;
  join_url: string | null;
  is_active: boolean;
};

function dateTime(value: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === 'kk' ? 'kk-KZ' : locale === 'uz' ? 'uz-UZ' : 'ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Tashkent',
  }).format(new Date(value));
}

/** datetime-local value in Tashkent time, the time partners read in the cabinet. */
function toLocalInput(value: string | null): string {
  if (!value) {
    return '';
  }
  const shifted = new Date(new Date(value).getTime() + 5 * 3600 * 1000);

  return shifted.toISOString().slice(0, 16);
}

function fromLocalInput(value: string): string {
  return `${value}:00+05:00`;
}

export function MitiNewsAdmin({ news, language }: { news: Paginated<AdminNews>; language: MitiLanguage | null }) {
  const { t, i18n } = useTranslation();
  const { navigate } = useQueryNavigation();
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const item = typeof editing === 'number' ? news.data.find((entry) => entry.id === editing) ?? null : null;

  return (
    <>
      <AdminPageHeader
        title={t('miti.admin.news.title')}
        description={t('miti.admin.news.description')}
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus aria-hidden="true" size={20} />
            {t('miti.admin.news.create')}
          </Button>
        }
      />
      <div className="mb-4">
        <LanguageFilter value={language} onChange={(value) => navigate({ language: value })} />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_32rem]">
        <div className="min-w-0">
          {news.data.length === 0 ? (
            <Panel>
              <EmptyState icon={Newspaper} title={t('miti.admin.news.empty')} />
            </Panel>
          ) : (
            <Panel padding="none" as="section" aria-label={t('miti.admin.news.title')}>
              <ul className="divide-y divide-line">
                {news.data.map((entry) => (
                  <ListRow
                    key={entry.id}
                    active={editing === entry.id}
                    image={<Thumb src={entry.preview_url} />}
                    title={entry.title}
                    meta={`${dateTime(entry.created_at, i18n.language)}${entry.author ? ` · ${entry.author}` : ''}`}
                    badges={
                      <>
                        <LanguageBadge language={entry.language} />
                        <Badge tone={entry.is_active ? 'success' : 'muted'} size="sm">
                          {entry.is_active ? t('miti.admin.active') : t('miti.admin.hidden')}
                        </Badge>
                      </>
                    }
                    onEdit={() => setEditing(entry.id)}
                    editLabel={t('commerce.edit')}
                  />
                ))}
              </ul>
            </Panel>
          )}
          <PagerFor page={news} />
        </div>
        {editing !== null && <NewsForm key={editing} news={item} onClose={() => setEditing(null)} />}
      </div>
    </>
  );
}

function NewsForm({ news, onClose }: { news: AdminNews | null; onClose: () => void }) {
  const { t } = useTranslation();
  const router = useRouter();
  const base = '/admin/miti/news';
  const form = useApiForm({
    language: news?.language ?? ('ru' as MitiLanguage),
    title: news?.title ?? '',
    content: news?.content ?? '',
    is_active: news?.is_active ?? true,
    preview: null as File | null,
    remove_preview: false,
  });
  const errors = form.errors as Record<string, string | undefined>;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    form.transform((data) => toFormData(data));
    void form.post(news ? `${base}/${news.id}` : base, {
      onSuccess: () => {
        router.refresh();
        if (news === null) {
          onClose();
        }
      },
    });
  };

  return (
    <Panel as="aside" className="xl:sticky xl:top-24">
      <PanelHeader
        title={news ? t('miti.admin.news.edit') : t('miti.admin.news.create')}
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
        <RichTextEditor id="miti-news-content" label={t('miti.admin.news.content')} value={form.data.content} onChange={(value) => form.setData('content', value)} error={errors.content} />
        <ImagePicker
          label={t('miti.admin.preview')}
          error={errors.preview}
          aspect="aspect-video"
          previous={form.data.remove_preview ? null : (news?.preview_url ?? null)}
          file={form.data.preview}
          onChange={(preview) => form.setData({ preview, remove_preview: false })}
          onRemove={() => form.setData({ preview: null, remove_preview: true })}
        />
        <Checkbox checked={form.data.is_active} onChange={(value) => form.setData('is_active', value)}>
          {t('miti.admin.showToPartners')}
        </Checkbox>
        <Button type="submit" block disabled={form.processing}>
          {form.processing ? t('shop.saving') : t('shop.save')}
        </Button>
      </form>
      {news && (
        <div className="mt-6 border-t border-line pt-5">
          <DeleteAction
            url={`${base}/${news.id}`}
            label={t('miti.admin.news.delete')}
            confirm={t('miti.admin.news.deleteConfirm')}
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

export function MitiEventsAdmin({ events, language }: { events: Paginated<AdminEvent>; language: MitiLanguage | null }) {
  const { t, i18n } = useTranslation();
  const { navigate } = useQueryNavigation();
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const item = typeof editing === 'number' ? events.data.find((entry) => entry.id === editing) ?? null : null;

  return (
    <>
      <AdminPageHeader
        title={t('miti.admin.events.title')}
        description={t('miti.admin.events.description')}
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus aria-hidden="true" size={20} />
            {t('miti.admin.events.create')}
          </Button>
        }
      />
      <div className="mb-4">
        <LanguageFilter value={language} onChange={(value) => navigate({ language: value })} />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="min-w-0">
          {events.data.length === 0 ? (
            <Panel>
              <EmptyState icon={CalendarDays} title={t('miti.admin.events.empty')} />
            </Panel>
          ) : (
            <Panel padding="none" as="section" aria-label={t('miti.admin.events.title')}>
              <ul className="divide-y divide-line">
                {events.data.map((entry) => (
                  <ListRow
                    key={entry.id}
                    active={editing === entry.id}
                    title={entry.title}
                    meta={`${dateTime(entry.starts_at, i18n.language)} · ${t(`miti.events.${entry.event_type}`)}`}
                    badges={
                      <>
                        <LanguageBadge language={entry.language} />
                        {new Date(entry.starts_at) < new Date() && (
                          <Badge tone="muted" size="sm">
                            {t('miti.admin.events.past')}
                          </Badge>
                        )}
                        <Badge tone={entry.is_active ? 'success' : 'muted'} size="sm">
                          {entry.is_active ? t('miti.admin.active') : t('miti.admin.hidden')}
                        </Badge>
                      </>
                    }
                    onEdit={() => setEditing(entry.id)}
                    editLabel={t('commerce.edit')}
                  />
                ))}
              </ul>
            </Panel>
          )}
          <PagerFor page={events} />
        </div>
        {editing !== null && <EventForm key={editing} event={item} onClose={() => setEditing(null)} />}
      </div>
    </>
  );
}

function EventForm({ event, onClose }: { event: AdminEvent | null; onClose: () => void }) {
  const { t } = useTranslation();
  const router = useRouter();
  const base = '/admin/miti/events';
  const form = useApiForm({
    language: event?.language ?? ('ru' as MitiLanguage),
    title: event?.title ?? '',
    event_type: event?.event_type ?? ('online' as 'online' | 'offline'),
    starts_at: toLocalInput(event?.starts_at ?? null),
    join_url: event?.join_url ?? '',
    is_active: event?.is_active ?? true,
  });
  const errors = form.errors as Record<string, string | undefined>;

  const submit = (submitEvent: FormEvent) => {
    submitEvent.preventDefault();
    form.transform((data) => ({ ...data, starts_at: fromLocalInput(data.starts_at), join_url: data.join_url || null }));
    const done = {
      onSuccess: () => {
        router.refresh();
        if (event === null) {
          onClose();
        }
      },
    };
    void (event ? form.patch(`${base}/${event.id}`, done) : form.post(base, done));
  };

  return (
    <Panel as="aside" className="xl:sticky xl:top-24">
      <PanelHeader
        title={event ? t('miti.admin.events.edit') : t('miti.admin.events.create')}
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
          <select value={form.data.language} onChange={(change) => form.setData('language', change.target.value)} className={adminInputClass}>
            {LANGUAGES.map((language) => (
              <option key={language} value={language}>
                {t(`miti.languages.${language}`)}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField label={t('miti.admin.title')} error={errors.title}>
          <input required maxLength={255} value={form.data.title} onChange={(change) => form.setData('title', change.target.value)} className={adminInputClass} />
        </AdminField>
        <AdminField label={t('miti.admin.events.type')} error={errors.event_type}>
          <select value={form.data.event_type} onChange={(change) => form.setData('event_type', change.target.value)} className={adminInputClass}>
            <option value="online">{t('miti.events.online')}</option>
            <option value="offline">{t('miti.events.offline')}</option>
          </select>
        </AdminField>
        <AdminField label={t('miti.admin.events.startsAt')} error={errors.starts_at} help={t('miti.admin.events.timezone')}>
          <input type="datetime-local" required value={form.data.starts_at} onChange={(change) => form.setData('starts_at', change.target.value)} className={adminInputClass} />
        </AdminField>
        <AdminField label={t('miti.admin.events.joinUrl')} error={errors.join_url}>
          <input type="url" value={form.data.join_url} required={form.data.event_type === 'online'} onChange={(change) => form.setData('join_url', change.target.value)} className={adminInputClass} />
        </AdminField>
        <Checkbox checked={form.data.is_active} onChange={(value) => form.setData('is_active', value)}>
          {t('miti.admin.showToPartners')}
        </Checkbox>
        <Button type="submit" block disabled={form.processing}>
          {form.processing ? t('shop.saving') : t('shop.save')}
        </Button>
      </form>
      {event && (
        <div className="mt-6 border-t border-line pt-5">
          <DeleteAction
            url={`${base}/${event.id}`}
            label={t('miti.admin.events.delete')}
            confirm={t('miti.admin.events.deleteConfirm')}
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
