'use client';

import { ArrowRight, CalendarDays, Clapperboard, FolderOpen, GraduationCap, ListOrdered, Newspaper } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import Link from '@/components/link';
import { buttonClass } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PageTitle, SectionTitle } from '@/components/ui/typography';
import { useSession } from '@/lib/session/context';
import { Cover, MitiNav, ProgressBar } from '@/features/miti/components/ui';
import { formatDuration } from '@/features/miti/format';
import type { Overview } from '@/features/miti/types';

import { EventCard, NewsCard } from './news-events';

const sections = [
  { id: 'learning', href: '/office/miti/learning', icon: GraduationCap },
  { id: 'media', href: '/office/miti/media', icon: Clapperboard },
  { id: 'materials', href: '/office/miti/materials', icon: FolderOpen },
] as const;

/** MITI home: onboarding progress, unfinished videos, sections, events and news. */
export default function MitiHome({ overview }: { overview: Overview }) {
  const { t } = useTranslation();
  const { user } = useSession();
  const steps = overview.first_steps;

  return (
    <>
      <PageTitle subtitle={t('miti.home.subtitle', { name: user?.firstName ?? '' })}>{t('miti.title')}</PageTitle>
      <MitiNav />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card tone="plum" padding="lg" className="flex flex-col">
          <ListOrdered aria-hidden="true" size={28} />
          <h2 className="mt-3 text-2xl font-extrabold">{t('miti.firstSteps.title')}</h2>
          <p className="mt-1 text-white/80">{t('miti.firstSteps.description')}</p>
          {steps.total > 0 && (
            <div className="mt-4">
              <div className="h-2 overflow-hidden rounded-full bg-white/20">
                <div className="h-full rounded-full bg-gold" style={{ width: `${steps.percent}%` }} />
              </div>
              <p className="mt-1.5 text-sm text-white/80">{t('miti.firstSteps.stepsCompleted', { completed: steps.completed, total: steps.total })}</p>
            </div>
          )}
          <Link href="/office/miti/first-steps" className={buttonClass({ variant: 'white', className: 'mt-5 self-start' })}>
            {steps.completed > 0 ? t('miti.continue') : t('miti.home.start')}
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </Card>
        <Card padding="lg">
          <p className="text-sm font-bold text-muted uppercase">{t('miti.home.status')}</p>
          <p className="mt-1 text-2xl font-extrabold text-ink">{t(`office.status.ranks.${overview.rank_code}`)}</p>
          <p className="mt-2 text-[15px] text-muted">{t('miti.home.statusHelp')}</p>
          <Link href="/office/status" className={buttonClass({ variant: 'secondary', size: 'sm', className: 'mt-4' })}>
            {t('miti.home.statusLink')}
          </Link>
        </Card>
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <li key={section.id}>
              <Link href={section.href} className="flex h-full items-center gap-4 rounded-card border border-line bg-white p-5 transition-shadow hover:shadow-card">
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-lavender text-primary-deep">
                  <Icon aria-hidden="true" size={24} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[17px] font-bold text-ink">{t(`miti.nav.${section.id}`)}</span>
                  <span className="block text-sm text-muted">{t(`miti.home.${section.id}Hint`)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {overview.continue_watching.length > 0 && (
        <section className="mt-10" aria-labelledby="miti-continue">
          <SectionTitle id="miti-continue">{t('miti.home.continueWatching')}</SectionTitle>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {overview.continue_watching.map((video) => (
              <li key={video.id}>
                <Link
                  href={`/office/miti/${video.section}/${video.category_id}/videos/${video.id}`}
                  className="group block overflow-hidden rounded-card border border-line bg-white hover:shadow-card"
                >
                  <Cover src={video.thumbnail_url}>
                    <span className="absolute right-2 bottom-2 rounded bg-black/70 px-1.5 py-0.5 text-xs font-bold text-white">
                      {formatDuration(video.duration_seconds)}
                    </span>
                  </Cover>
                  <div className="p-4">
                    <p className="text-xs font-bold text-muted uppercase">{video.category_title}</p>
                    <p className="mt-1 line-clamp-2 font-bold text-ink group-hover:text-primary">{video.title}</p>
                    <ProgressBar percent={video.progress?.percent ?? 0} label={t('miti.progress')} className="mt-3" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="miti-events">
          <SectionTitle
            id="miti-events"
            actions={<Link href="/office/miti/events" className="text-[15px] font-bold text-primary">{t('miti.viewAll')}</Link>}
          >
            {t('miti.home.events')}
          </SectionTitle>
          {overview.events.length === 0 ? (
            <Card className="flex items-center gap-3 text-muted">
              <CalendarDays aria-hidden="true" size={22} />
              {t('miti.events.empty')}
            </Card>
          ) : (
            <ul className="space-y-3">
              {overview.events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="miti-news">
          <SectionTitle
            id="miti-news"
            actions={<Link href="/office/miti/news" className="text-[15px] font-bold text-primary">{t('miti.viewAll')}</Link>}
          >
            {t('miti.home.news')}
          </SectionTitle>
          {overview.news.length === 0 ? (
            <Card className="flex items-center gap-3 text-muted">
              <Newspaper aria-hidden="true" size={22} />
              {t('miti.news.empty')}
            </Card>
          ) : (
            <ul className="space-y-3">
              {overview.news.map((item) => (
                <NewsCard key={item.id} news={item} compact />
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
