'use client';

import { useCallback, useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';
import { CheckCircle2, ListOrdered } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';

import { cn } from '@/components/ui/cn';
import { EmptyState, Skeleton } from '@/components/ui/empty-state';
import { PageTitle } from '@/components/ui/typography';
import { BunnyPlayer } from '@/features/miti/components/bunny-player';
import { Cover, MitiNav, ProgressBar } from '@/features/miti/components/ui';
import { formatDuration } from '@/features/miti/format';
import type { FirstSteps, Playback } from '@/features/miti/types';

/** The onboarding playlist: open to every partner, whatever the rank. */
export default function MitiFirstSteps({ steps }: { steps: FirstSteps }) {
  const { t } = useTranslation();
  const router = useRouter();
  const firstOpen = steps.items.find((step) => step.video && !step.completed) ?? steps.items.find((step) => step.video);
  const [selected, setSelected] = useState<number | null>(firstOpen?.id ?? null);
  const [result, setResult] = useState<{ for: number; playback: Playback | null } | null>(null);
  const playback = result?.for === selected ? result.playback : null;
  const failed = result?.for === selected && result.playback === null;
  const step = steps.items.find((item) => item.id === selected) ?? null;

  useEffect(() => {
    if (selected === null) {
      return;
    }
    let cancelled = false;
    api
      .post<{ playback: Playback }>(`/miti/first-steps/${selected}/playback`)
      .then(({ playback: signed }) => {
        if (!cancelled) {
          setResult({ for: selected, playback: signed });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResult({ for: selected, playback: null });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selected]);

  const saveProgress = useCallback(
    (seconds: number, completed: boolean) =>
      api.put(`/miti/videos/${playback?.video_id}/progress`, { watched_seconds: seconds, completed }).then(() => {
        if (completed) {
          router.refresh();
        }
      }),
    [playback?.video_id, router],
  );

  return (
    <>
      <PageTitle subtitle={t('miti.firstSteps.description')}>{t('miti.firstSteps.title')}</PageTitle>
      <MitiNav />
      {steps.items.length === 0 ? (
        <EmptyState icon={ListOrdered} title={t('miti.firstSteps.empty')} />
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0">
            {step?.video ? (
              failed ? (
                <p role="alert" className="rounded-card bg-red-50 p-4 text-red-700">
                  {t('miti.firstSteps.videoUnavailable')}
                </p>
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
              )
            ) : (
              <p className="rounded-card bg-lavender-soft p-4 text-muted">{t('miti.firstSteps.videoNotSelected')}</p>
            )}
            {step && (
              <>
                <p className="mt-5 text-sm font-bold text-primary">
                  {t('miti.firstSteps.step', { number: steps.items.indexOf(step) + 1 })}
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-ink">{step.title}</h2>
                {step.description && <p className="mt-2 text-[16px] whitespace-pre-line text-muted">{step.description}</p>}
              </>
            )}
          </div>
          <aside className="rounded-card border border-line bg-white p-4 xl:sticky xl:top-24">
            <p className="text-sm font-bold text-muted">{t('miti.firstSteps.overall')}</p>
            <ProgressBar percent={steps.percent} label={t('miti.firstSteps.overall')} className="mt-2" />
            <p className="mt-1.5 text-sm text-muted">{t('miti.firstSteps.stepsCompleted', { completed: steps.completed, total: steps.total })}</p>
            <ol className="mt-4 space-y-1">
              {steps.items.map((item, position) => (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={!item.video}
                    aria-current={item.id === selected ? 'true' : undefined}
                    onClick={() => setSelected(item.id)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-card p-2.5 text-left',
                      item.id === selected ? 'bg-lavender' : 'hover:bg-lavender-soft disabled:opacity-60',
                    )}
                  >
                    <Cover src={item.video?.thumbnail_url ?? null} className="w-24 shrink-0 rounded-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-muted">{t('miti.firstSteps.step', { number: position + 1 })}</span>
                      <span className="line-clamp-2 block text-[15px] font-bold text-ink">{item.title}</span>
                      {item.video && <span className="block text-xs text-muted">{formatDuration(item.video.duration_seconds)}</span>}
                    </span>
                    {item.completed && <CheckCircle2 aria-label={t('miti.watched')} size={20} className="shrink-0 text-emerald-600" />}
                  </button>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      )}
    </>
  );
}
