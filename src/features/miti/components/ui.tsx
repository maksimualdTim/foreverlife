'use client';

import type { ReactNode } from 'react';

import {
  CalendarDays,
  CheckCircle2,
  Clapperboard,
  FolderOpen,
  GraduationCap,
  Home,
  ListOrdered,
  Lock,
  Newspaper,
  PlayCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import Link from '@/components/link';
import { cn } from '@/components/ui/cn';
import { usePathname } from '@/hooks/use-pathname';

import { formatDuration } from '../format';
import type { MitiCategory, MitiVideo } from '../types';

const tabs = [
  { id: 'home', href: '/office/miti', icon: Home, exact: true },
  { id: 'firstSteps', href: '/office/miti/first-steps', icon: ListOrdered },
  { id: 'learning', href: '/office/miti/learning', icon: GraduationCap },
  { id: 'media', href: '/office/miti/media', icon: Clapperboard },
  { id: 'materials', href: '/office/miti/materials', icon: FolderOpen },
  { id: 'news', href: '/office/miti/news', icon: Newspaper },
  { id: 'events', href: '/office/miti/events', icon: CalendarDays },
] as const;

/** Section tabs of the learning module, under the cabinet navigation. */
export function MitiNav() {
  const { t } = useTranslation();
  const pathname = usePathname();

  return (
    <nav aria-label={t('miti.title')} className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-2">
        {tabs.map((tab) => {
          const active = 'exact' in tab ? pathname === tab.href : pathname.startsWith(tab.href);
          const Icon = tab.icon;

          return (
            <li key={tab.id}>
              <Link
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[15px] font-bold whitespace-nowrap transition-colors',
                  active
                    ? 'border-primary bg-primary text-white'
                    : 'border-line bg-white text-default-700 hover:border-line-strong hover:text-primary',
                )}
              >
                <Icon aria-hidden="true" size={18} strokeWidth={1.75} />
                {t(`miti.nav.${tab.id}`)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function ProgressBar({ percent, label, className }: { percent: number; label: string; className?: string }) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={cn('h-2 overflow-hidden rounded-full bg-lavender-soft', className)}
    >
      <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${value}%` }} />
    </div>
  );
}

/** Cover image with a gradient fallback. */
export function Cover({ src, children, className }: { src: string | null; children?: ReactNode; className?: string }) {
  return (
    <div className={cn('relative aspect-video overflow-hidden bg-gradient-to-br from-plum to-plum-light', className)}>
      {src && <img src={src} alt="" loading="lazy" className="size-full object-cover" />}
      {children}
    </div>
  );
}

/** A lesson section / media category: open, in progress or locked until a rank. */
export function CategoryCard({ category, href }: { category: MitiCategory; href: string }) {
  const { t } = useTranslation();
  const rank = t(`office.status.ranks.${category.required_rank_code}`);

  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white transition-shadow hover:shadow-card"
    >
      <Cover src={category.preview_url}>
        {!category.can_access && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white">
            <span className="inline-flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 text-sm font-bold">
              <Lock aria-hidden="true" size={16} />
              {t('miti.opensAt', { rank })}
            </span>
          </span>
        )}
      </Cover>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[17px] leading-snug font-bold text-ink group-hover:text-primary">{category.title}</h3>
        {category.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{category.description}</p>}
        <p className="mt-auto pt-3 text-sm text-muted">
          {t('miti.videosCount', { count: category.videos_count })} · {formatDuration(category.total_duration_seconds)}
        </p>
        {category.can_access && category.videos_count > 0 && (
          <div className="mt-2">
            <ProgressBar percent={category.progress_percent} label={t('miti.progress')} />
            <p className="mt-1 text-xs text-muted">
              {t('miti.completedOf', { completed: category.completed_videos_count, total: category.videos_count })}
            </p>
          </div>
        )}
      </div>
    </Link>
  );
}

/** One video in a list: number, cover, title, duration and progress. */
export function VideoRow({
  video,
  index,
  href,
  locked,
  current,
}: {
  video: MitiVideo;
  index: number;
  href: string | null;
  locked?: boolean;
  current?: boolean;
}) {
  const { t } = useTranslation();
  const done = video.progress?.completed ?? false;
  const content = (
    <>
      <span className="w-6 shrink-0 text-center text-sm font-bold text-muted tabular-nums">{index}</span>
      <Cover src={video.thumbnail_url} className="w-28 shrink-0 rounded-xl sm:w-36">
        <span className="absolute right-1.5 bottom-1.5 rounded bg-black/70 px-1.5 py-0.5 text-xs font-bold text-white tabular-nums">
          {formatDuration(video.duration_seconds)}
        </span>
      </Cover>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-[15px] font-bold text-ink sm:text-[16px]">{video.title}</span>
        {video.progress && !done && (
          <ProgressBar percent={video.progress.percent} label={t('miti.progress')} className="mt-2 max-w-48" />
        )}
      </span>
      <span className="shrink-0 text-primary">
        {locked ? (
          <Lock aria-label={t('miti.locked')} size={20} className="text-muted" />
        ) : done ? (
          <CheckCircle2 aria-label={t('miti.watched')} size={22} className="text-emerald-600" />
        ) : (
          <PlayCircle aria-hidden="true" size={22} />
        )}
      </span>
    </>
  );
  const className = cn(
    'flex items-center gap-3 rounded-card p-2.5 sm:gap-4 sm:p-3',
    current ? 'bg-lavender' : href ? 'hover:bg-lavender-soft' : 'opacity-75',
  );

  return (
    <li>
      {href && !locked ? (
        <Link href={href} aria-current={current ? 'true' : undefined} className={className}>
          {content}
        </Link>
      ) : (
        <div className={className}>{content}</div>
      )}
    </li>
  );
}

export function LockedNotice({ rankCode }: { rankCode: string }) {
  const { t } = useTranslation();

  return (
    <div className="flex items-start gap-3 rounded-card border border-gold/40 bg-gold-soft p-4 text-[15px] text-[#8a5a0b]">
      <Lock aria-hidden="true" size={20} className="mt-0.5 shrink-0" />
      <div>
        <p className="font-bold">{t('miti.lockedTitle')}</p>
        <p className="mt-0.5">{t('miti.lockedDescription', { rank: t(`office.status.ranks.${rankCode}`) })}</p>
      </div>
    </div>
  );
}
