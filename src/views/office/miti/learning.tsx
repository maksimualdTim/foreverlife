'use client';

import { useCallback, useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';
import { ChevronRight, GraduationCap } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';

import Link from '@/components/link';
import { buttonClass } from '@/components/ui/button';
import { EmptyState, Skeleton } from '@/components/ui/empty-state';
import { BackLink, PageTitle } from '@/components/ui/typography';
import { BunnyPlayer } from '@/features/miti/components/bunny-player';
import { CategoryCard, LockedNotice, MitiNav, ProgressBar, VideoRow } from '@/features/miti/components/ui';
import { formatDuration } from '@/features/miti/format';
import type { MitiCategory, MitiSection, MitiVideo, Playback } from '@/features/miti/types';

/** All lesson sections or media categories; locked ones show the rank that opens them. */
export function MitiSectionPage({ section, categories }: { section: MitiSection; categories: MitiCategory[] }) {
  const { t } = useTranslation();

  return (
    <>
      <PageTitle subtitle={t(`miti.${section}.subtitle`)}>{t(`miti.${section}.title`)}</PageTitle>
      <MitiNav />
      {categories.length === 0 ? (
        <EmptyState icon={GraduationCap} title={t(`miti.${section}.empty`)} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryCard category={category} href={`/office/miti/${section}/${category.id}`} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function MitiCategoryPage({ category, videos }: { category: MitiCategory; videos: MitiVideo[] }) {
  const { t } = useTranslation();
  const section = category.section;
  const next = videos.find((video) => !video.progress?.completed) ?? videos[0];

  return (
    <>
      <BackLink href={`/office/miti/${section}`}>{t(`miti.${section}.back`)}</BackLink>
      <PageTitle className="mt-4" subtitle={category.description ?? undefined}>
        {category.title}
      </PageTitle>
      <MitiNav />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-label={t('miti.videos')}>
          {!category.can_access && (
            <div className="mb-4">
              <LockedNotice rankCode={category.required_rank_code} />
            </div>
          )}
          {videos.length === 0 ? (
            <EmptyState icon={GraduationCap} title={t('miti.emptyCategory')} />
          ) : (
            <ol className="space-y-1 rounded-card border border-line bg-white p-2">
              {videos.map((video, index) => (
                <VideoRow
                  key={video.id}
                  video={video}
                  index={index + 1}
                  locked={!category.can_access}
                  href={`/office/miti/${section}/${category.id}/videos/${video.id}`}
                />
              ))}
            </ol>
          )}
        </section>
        <aside className="rounded-card border border-line bg-white p-5 xl:sticky xl:top-24">
          <p className="text-sm text-muted">
            {t('miti.videosCount', { count: category.videos_count })} · {formatDuration(category.total_duration_seconds)}
          </p>
          <ProgressBar percent={category.progress_percent} label={t('miti.progress')} className="mt-3" />
          <p className="mt-1.5 text-sm text-muted">
            {t('miti.completedOf', { completed: category.completed_videos_count, total: category.videos_count })}
          </p>
          {category.can_access && next && (
            <Link href={`/office/miti/${section}/${category.id}/videos/${next.id}`} className={buttonClass({ block: true, className: 'mt-4' })}>
              {category.completed_videos_count > 0 ? t('miti.continue') : t('miti.startWatching')}
              <ChevronRight aria-hidden="true" size={18} />
            </Link>
          )}
        </aside>
      </div>
    </>
  );
}

/**
 * Video page: asks the API for a signed, short-lived player URL (the access
 * check happens there), then saves progress while the video plays.
 */
export function MitiPlayerPage({ category, videos, videoId }: { category: MitiCategory; videos: MitiVideo[]; videoId: number }) {
  const { t } = useTranslation();
  const router = useRouter();
  const section = category.section;
  // Results are keyed by the requested video, so a new video starts empty.
  const [result, setResult] = useState<{ for: number; playback: Playback | null; error: string | null } | null>(null);
  const playback = result?.for === videoId ? result.playback : null;
  const error = result?.for === videoId ? result.error : null;
  const index = videos.findIndex((video) => video.id === (playback?.video_id ?? videoId));
  const current = videos[index];
  const next = index >= 0 ? videos[index + 1] : undefined;

  useEffect(() => {
    let cancelled = false;
    api
      .post<{ playback: Playback }>(`/miti/videos/${videoId}/playback`)
      .then(({ playback: signed }) => {
        if (cancelled) {
          return;
        }
        // The id may resolve to the version in the current language.
        if (signed.video_id !== videoId) {
          router.replace(`/office/miti/${section}/${signed.category_id}/videos/${signed.video_id}`);
        }
        setResult({ for: videoId, playback: signed, error: null });
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setResult({
            for: videoId,
            playback: null,
            error: isApiError(reason) && reason.status === 403 ? t('miti.forbidden') : t('miti.player.loadError'),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [videoId, section, router, t]);

  const saveProgress = useCallback(
    (seconds: number, completed: boolean) => api.put(`/miti/videos/${playback?.video_id ?? videoId}/progress`, { watched_seconds: seconds, completed }),
    [playback?.video_id, videoId],
  );

  return (
    <>
      <BackLink href={`/office/miti/${section}/${category.id}`}>{category.title}</BackLink>
      <div className="mt-4 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          {error ? (
            category.can_access ? (
              <p role="alert" className="rounded-card bg-red-50 p-4 text-red-700">
                {error}
              </p>
            ) : (
              <LockedNotice rankCode={category.required_rank_code} />
            )
          ) : playback ? (
            <BunnyPlayer
              key={playback.player_url}
              playerUrl={playback.player_url}
              title={playback.title}
              initialSeconds={playback.completed ? 0 : playback.watched_seconds}
              durationSeconds={playback.duration_seconds}
              onProgress={saveProgress}
            />
          ) : (
            <Skeleton className="aspect-video w-full rounded-card" />
          )}
          <h1 className="mt-5 text-2xl leading-tight font-extrabold text-ink sm:text-[1.75rem]">{playback?.title ?? current?.title}</h1>
          {(playback?.description ?? current?.description) && (
            <p className="mt-2 text-[16px] whitespace-pre-line text-muted">{playback?.description ?? current?.description}</p>
          )}
          {next && category.can_access && (
            <Link href={`/office/miti/${section}/${category.id}/videos/${next.id}`} className={buttonClass({ variant: 'secondary', className: 'mt-5' })}>
              {t('miti.player.next')}: {next.title}
              <ChevronRight aria-hidden="true" size={18} />
            </Link>
          )}
        </div>
        <aside aria-label={t('miti.videos')} className="rounded-card border border-line bg-white p-2 xl:sticky xl:top-24 xl:max-h-[calc(100dvh-8rem)] xl:overflow-y-auto">
          <p className="px-2.5 pt-2 pb-1 text-sm font-bold text-muted">{category.title}</p>
          <ol className="space-y-1">
            {videos.map((video, position) => (
              <VideoRow
                key={video.id}
                video={video}
                index={position + 1}
                locked={!category.can_access}
                current={video.id === current?.id}
                href={`/office/miti/${section}/${category.id}/videos/${video.id}`}
              />
            ))}
          </ol>
        </aside>
      </div>
    </>
  );
}
