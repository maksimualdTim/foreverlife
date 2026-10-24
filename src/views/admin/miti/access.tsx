'use client';

import { type FormEvent, useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';
import { Megaphone, Send, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { toFormData } from '@/lib/forms/form-data';
import { useApiForm } from '@/lib/forms/use-api-form';

import Link from '@/components/link';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button, buttonClass } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { AdminPageHeader, Panel, PanelHeader } from '@/features/admin/components/panel';
import { formatOfficeNumber } from '@/i18n/number';
import {
  AdminSearch,
  firstError,
  PagerFor,
  useQueryNavigation,
} from '@/features/miti/admin/components';
import { RANKS, type Paginated, type RankCode } from '@/features/miti/types';
import { AdminField, adminInputClass, FormErrors } from '@/features/shop/components/admin-fields';

export type MitiAccessUser = {
  id: number;
  public_id: string | null;
  name: string;
  phone: string;
  market: 'UZ' | 'KZ';
  role: string;
  current_rank: number | null;
  current_rank_code: RankCode;
  rank_override: number | null;
  effective_rank: number;
  effective_rank_code: RankCode;
  telegram_username: string | null;
  telegram_linked: boolean;
  completed_videos: number;
};

/** Who sees which MITI content: partner rank, override and the effective rank. */
export function MitiUsersAdmin({
  users,
  filters,
}: {
  users: Paginated<MitiAccessUser>;
  filters: { search: string | null; override: string | null; telegram: string | null };
}) {
  const { t } = useTranslation();
  const { navigate } = useQueryNavigation();

  return (
    <>
      <AdminPageHeader
        title={t('miti.admin.users.title')}
        description={t('miti.admin.users.description', { total: formatOfficeNumber(users.total) })}
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <AdminSearch label={t('miti.admin.users.search')} value={filters.search} onSearch={(value) => navigate({ search: value || null })} />
        <select
          aria-label={t('miti.admin.users.overrideFilter')}
          value={filters.override ?? ''}
          onChange={(event) => navigate({ override: event.target.value || null })}
          className={adminInputClass + ' mt-0 max-w-[14rem]'}
        >
          <option value="">{t('miti.admin.users.overrideAny')}</option>
          <option value="set">{t('miti.admin.users.overrideSet')}</option>
          <option value="none">{t('miti.admin.users.overrideNone')}</option>
        </select>
        <select
          aria-label={t('miti.admin.users.telegramFilter')}
          value={filters.telegram ?? ''}
          onChange={(event) => navigate({ telegram: event.target.value || null })}
          className={adminInputClass + ' mt-0 max-w-[14rem]'}
        >
          <option value="">{t('miti.admin.users.telegramAny')}</option>
          <option value="linked">{t('miti.admin.users.telegramLinked')}</option>
          <option value="none">{t('miti.admin.users.telegramNone')}</option>
        </select>
      </div>
      {users.data.length === 0 ? (
        <Panel>
          <EmptyState icon={Users} title={t('miti.admin.users.empty')} />
        </Panel>
      ) : (
        <Panel padding="none" as="section" aria-label={t('miti.admin.users.title')}>
          <ul className="divide-y divide-line">
            {users.data.map((user) => (
              <UserRow key={user.id} user={user} />
            ))}
          </ul>
        </Panel>
      )}
      <PagerFor page={users} />
    </>
  );
}

function UserRow({ user }: { user: MitiAccessUser }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = (rank: number | null) => {
    setBusy(true);
    setError(null);
    api
      .patch(`/admin/miti/users/${user.id}/rank-override`, { rank })
      .then(() => router.refresh())
      .catch((reason: unknown) => setError(firstError(reason)))
      .finally(() => setBusy(false));
  };

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4 sm:px-5">
      <div className="min-w-0 flex-1">
        <p className="text-[16px] font-bold text-ink">
          {user.name} {user.public_id && <span className="font-normal text-muted">· ID {user.public_id}</span>}
        </p>
        <p className="mt-0.5 text-sm text-muted">
          {user.phone} · {user.market} · {t('miti.admin.users.rank')}: {t(`office.status.ranks.${user.current_rank_code}`)}
          {user.telegram_username ? ` · @${user.telegram_username}` : user.telegram_linked ? ' · Telegram ✓' : ''}
          {' · '}
          {t('miti.admin.users.completedVideos', { count: user.completed_videos })}
        </p>
        {error && <p role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
      </div>
      <Badge tone={user.rank_override === null ? 'lavender' : 'gold'} size="sm">
        {t('miti.admin.users.access')}: {t(`office.status.ranks.${user.effective_rank_code}`)}
      </Badge>
      <label className="text-sm font-bold text-ink">
        <span className="sr-only">{t('miti.admin.users.override')}</span>
        <select
          disabled={busy}
          value={user.rank_override === null ? '' : String(user.rank_override)}
          onChange={(event) => save(event.target.value === '' ? null : Number(event.target.value))}
          className={adminInputClass + ' mt-0 min-h-11 py-2 text-[15px]'}
        >
          <option value="">{t('miti.admin.users.noOverride')}</option>
          {RANKS.filter((rank) => rank.value >= 0).map((rank) => (
            <option key={rank.value} value={rank.value}>
              {t('miti.admin.users.overrideTo', { rank: t(`office.status.ranks.${rank.code}`) })}
            </option>
          ))}
        </select>
      </label>
    </li>
  );
}

export type Subscriber = {
  id: number;
  telegram_user_id: number;
  username: string | null;
  name: string;
  language_code: string | null;
  source: 'bot' | 'legacy_miti';
  is_active: boolean;
  started_at: string | null;
  last_started_at: string | null;
  blocked_at: string | null;
  user: { public_id: string | null; name: string } | null;
};

export function MitiSubscribersAdmin({
  subscribers,
  totals,
  filters,
}: {
  subscribers: Paginated<Subscriber>;
  totals: { active: number; all: number };
  filters: { search: string | null; active: string | null };
}) {
  const { t } = useTranslation();
  const { navigate } = useQueryNavigation();

  return (
    <>
      <AdminPageHeader
        title={t('miti.admin.subscribers.title')}
        description={t('miti.admin.subscribers.description', { active: formatOfficeNumber(totals.active), all: formatOfficeNumber(totals.all) })}
        actions={
          <Link href="/office/admin/miti/broadcasts" className={buttonClass()}>
            <Megaphone aria-hidden="true" size={20} />
            {t('miti.admin.broadcasts.title')}
          </Link>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <AdminSearch label={t('miti.admin.subscribers.search')} value={filters.search} onSearch={(value) => navigate({ search: value || null })} />
        <select
          aria-label={t('miti.admin.status')}
          value={filters.active ?? ''}
          onChange={(event) => navigate({ active: event.target.value || null })}
          className={adminInputClass + ' mt-0 max-w-[14rem]'}
        >
          <option value="">{t('miti.admin.all')}</option>
          <option value="active">{t('miti.admin.subscribers.active')}</option>
          <option value="inactive">{t('miti.admin.subscribers.inactive')}</option>
        </select>
      </div>
      {subscribers.data.length === 0 ? (
        <Panel>
          <EmptyState icon={Users} title={t('miti.admin.subscribers.empty')} />
        </Panel>
      ) : (
        <Panel padding="none" as="section" aria-label={t('miti.admin.subscribers.title')}>
          <ul className="divide-y divide-line">
            {subscribers.data.map((subscriber) => (
              <li key={subscriber.id} className="flex flex-wrap items-center gap-3 p-4 sm:px-5">
                <div className="min-w-0 flex-1">
                  <p className="text-[16px] font-bold text-ink">
                    {subscriber.name || '—'} {subscriber.username && <span className="font-normal text-muted">@{subscriber.username}</span>}
                  </p>
                  <p className="mt-0.5 text-sm text-muted">
                    Telegram ID {subscriber.telegram_user_id}
                    {subscriber.user ? ` · ${subscriber.user.name} (ID ${subscriber.user.public_id ?? '—'})` : ` · ${t('miti.admin.subscribers.notLinked')}`}
                  </p>
                </div>
                {subscriber.source === 'legacy_miti' && (
                  <Badge tone="gold" size="sm">
                    {t('miti.admin.subscribers.legacy')}
                  </Badge>
                )}
                <Badge tone={subscriber.is_active ? 'success' : 'muted'} size="sm">
                  {subscriber.is_active ? t('miti.admin.subscribers.active') : t('miti.admin.subscribers.inactive')}
                </Badge>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      <PagerFor page={subscribers} />
    </>
  );
}

export type Broadcast = {
  id: number;
  text: string | null;
  file_name: string | null;
  file_kind: string | null;
  status: 'queued' | 'sending' | 'completed' | 'failed';
  total_recipients: number;
  sent_count: number;
  failed_count: number;
  blocked_count: number;
  last_error: string | null;
  author: string | null;
  created_at: string;
};

const broadcastTone: Record<Broadcast['status'], BadgeTone> = {
  queued: 'muted',
  sending: 'gold',
  completed: 'success',
  failed: 'danger',
};

/** Messages to everyone who started the bot, with an optional photo, video or file. */
export function MitiBroadcastsAdmin({ broadcasts, activeSubscribers }: { broadcasts: Paginated<Broadcast>; activeSubscribers: number }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [confirming, setConfirming] = useState(false);
  const form = useApiForm({ text: '' });
  const errors = form.errors as Record<string, string | undefined>;
  const running = broadcasts.data.some((broadcast) => broadcast.status === 'queued' || broadcast.status === 'sending');

  useEffect(() => {
    if (!running) {
      return;
    }
    const timer = window.setInterval(() => router.refresh(), 5000);

    return () => window.clearInterval(timer);
  }, [running, router]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!confirming) {
      setConfirming(true);

      return;
    }
    form.transform((data) => (file === null ? data : toFormData({ ...data, file })));
    void form.post('/admin/miti/broadcasts', {
      resetOnSuccess: true,
      onSuccess: () => {
        setFile(null);
        setConfirming(false);
        router.refresh();
      },
      onError: () => setConfirming(false),
    });
  };

  return (
    <>
      <AdminPageHeader
        title={t('miti.admin.broadcasts.title')}
        description={t('miti.admin.broadcasts.description', { count: formatOfficeNumber(activeSubscribers) })}
        actions={
          <Link href="/office/admin/miti/subscribers" className={buttonClass({ variant: 'secondary' })}>
            <Users aria-hidden="true" size={20} />
            {t('miti.admin.subscribers.title')}
          </Link>
        }
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_28rem]">
        <div className="min-w-0 xl:order-2">
          <Panel as="section" aria-labelledby="broadcast-new" className="xl:sticky xl:top-24">
            <PanelHeader id="broadcast-new" title={t('miti.admin.broadcasts.new')} />
            <form onSubmit={submit} className="space-y-4">
              <FormErrors errors={errors} />
              <AdminField label={t('miti.admin.broadcasts.text')} error={errors.text} help={t('miti.admin.broadcasts.textHelp')}>
                <textarea
                  rows={6}
                  maxLength={file ? 1024 : 4096}
                  value={form.data.text}
                  onChange={(event) => {
                    setConfirming(false);
                    form.setData('text', event.target.value);
                  }}
                  className={adminInputClass}
                />
              </AdminField>
              <AdminField label={t('miti.admin.broadcasts.file')} error={errors.file} help={t('miti.admin.broadcasts.fileHelp')}>
                <input
                  type="file"
                  onChange={(event) => {
                    setConfirming(false);
                    setFile(event.target.files?.[0] ?? null);
                  }}
                  className="mt-2 block w-full text-[15px]"
                />
              </AdminField>
              {confirming && (
                <p role="status" className="rounded-card bg-gold-soft px-4 py-3 text-[15px] text-[#8a5a0b]">
                  {t('miti.admin.broadcasts.confirm', { count: formatOfficeNumber(activeSubscribers) })}
                </p>
              )}
              <Button type="submit" block disabled={form.processing || (form.data.text.trim() === '' && file === null)}>
                <Send aria-hidden="true" size={18} />
                {confirming ? t('miti.admin.broadcasts.sendNow') : t('miti.admin.broadcasts.send')}
              </Button>
            </form>
          </Panel>
        </div>
        <div className="min-w-0 xl:order-1">
          {broadcasts.data.length === 0 ? (
            <Panel>
              <EmptyState icon={Megaphone} title={t('miti.admin.broadcasts.empty')} />
            </Panel>
          ) : (
            <Panel padding="none" as="section" aria-label={t('miti.admin.broadcasts.history')}>
              <ul className="divide-y divide-line">
                {broadcasts.data.map((broadcast) => (
                  <li key={broadcast.id} className="p-4 sm:px-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={broadcastTone[broadcast.status]} size="sm">
                        {t(`miti.admin.broadcasts.statuses.${broadcast.status}`)}
                      </Badge>
                      <span className="text-sm text-muted">
                        {new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(broadcast.created_at))}
                        {broadcast.author ? ` · ${broadcast.author}` : ''}
                      </span>
                    </div>
                    {broadcast.text && <p className="mt-2 line-clamp-3 text-[15px] whitespace-pre-line text-ink">{broadcast.text}</p>}
                    {broadcast.file_name && <p className="mt-1 text-sm text-muted">📎 {broadcast.file_name}</p>}
                    <p className="mt-2 text-sm text-muted">
                      {t('miti.admin.broadcasts.stats', {
                        sent: broadcast.sent_count,
                        total: broadcast.total_recipients,
                        blocked: broadcast.blocked_count,
                        failed: broadcast.failed_count,
                      })}
                    </p>
                    {broadcast.last_error && broadcast.failed_count > 0 && <p className="mt-1 text-xs text-red-700">{broadcast.last_error}</p>}
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          <PagerFor page={broadcasts} />
        </div>
      </div>
    </>
  );
}
