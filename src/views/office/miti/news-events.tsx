'use client';

import { CalendarDays, ExternalLink, MapPin, Newspaper, Video } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import Link from '@/components/link';
import { Badge } from '@/components/ui/badge';
import { buttonClass } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { BackLink, PageTitle } from '@/components/ui/typography';
import { Pager } from '@/features/admin/components/pager';
import { Cover, MitiNav } from '@/features/miti/components/ui';
import type { MitiEvent, NewsItem, Paginated } from '@/features/miti/types';

function useDateFormat() {
  const { i18n } = useTranslation();
  const locale = i18n.language === 'kk' ? 'kk-KZ' : i18n.language === 'uz' ? 'uz-UZ' : 'ru-RU';

  return (value: string, withTime = false) =>
    new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      ...(withTime ? { hour: '2-digit', minute: '2-digit' } : { year: 'numeric' }),
      timeZone: 'Asia/Tashkent',
    }).format(new Date(value));
}

export function EventCard({ event }: { event: MitiEvent }) {
  const { t } = useTranslation();
  const format = useDateFormat();
  const Icon = event.event_type === 'online' ? Video : MapPin;

  return (
    <li className="flex flex-wrap items-center gap-4 rounded-card border border-line bg-white p-4">
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-lavender text-primary-deep">
        <Icon aria-hidden="true" size={22} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-ink">{event.title}</p>
        <p className="mt-0.5 text-sm text-muted">
          {format(event.starts_at, true)} · {t(`miti.events.${event.event_type}`)}
        </p>
      </div>
      {event.join_url && (
        <a href={event.join_url} target="_blank" rel="noopener noreferrer" className={buttonClass({ size: 'sm', variant: 'secondary' })}>
          {t('miti.events.join')}
          <ExternalLink aria-hidden="true" size={16} />
        </a>
      )}
    </li>
  );
}

export function NewsCard({ news, compact = false }: { news: NewsItem; compact?: boolean }) {
  const format = useDateFormat();

  return (
    <li>
      <Link href={`/office/miti/news/${news.id}`} className="group flex gap-4 rounded-card border border-line bg-white p-3 hover:shadow-card">
        {!compact || news.preview_url ? <Cover src={news.preview_url} className="w-28 shrink-0 rounded-xl sm:w-40" /> : null}
        <span className="min-w-0 flex-1 py-1">
          <span className="block text-xs text-muted">{news.published_at ? format(news.published_at) : ''}</span>
          <span className="mt-1 line-clamp-2 block font-bold text-ink group-hover:text-primary">{news.title}</span>
          {!compact && <span className="mt-1 line-clamp-2 block text-sm text-muted">{news.excerpt}</span>}
        </span>
      </Link>
    </li>
  );
}

export function MitiNewsList({ news }: { news: Paginated<NewsItem> }) {
  const { t } = useTranslation();

  return (
    <>
      <PageTitle>{t('miti.news.title')}</PageTitle>
      <MitiNav />
      {news.data.length === 0 ? (
        <EmptyState icon={Newspaper} title={t('miti.news.empty')} />
      ) : (
        <ul className="space-y-3">
          {news.data.map((item) => (
            <NewsCard key={item.id} news={item} />
          ))}
        </ul>
      )}
      <Pager links={news.links} className="mt-6" />
    </>
  );
}

export function MitiNewsItem({ news }: { news: NewsItem & { content: string } }) {
  const { t } = useTranslation();
  const format = useDateFormat();

  return (
    <article className="mx-auto max-w-3xl">
      <BackLink href="/office/miti/news">{t('miti.news.back')}</BackLink>
      <p className="mt-4 text-sm text-muted">{news.published_at ? format(news.published_at) : ''}</p>
      <h1 className="mt-1 text-[2rem] leading-tight font-extrabold text-ink sm:text-[2.5rem]">{news.title}</h1>
      {news.preview_url && <Cover src={news.preview_url} className="mt-6 rounded-card" />}
      {/* Sanitized by Laravel (RichTextSanitizer) when it was saved. */}
      <div className="prose-content mt-6 text-[17px] leading-7 text-ink [&_a]:text-primary [&_a]:underline [&_li]:ml-5 [&_ol]:list-decimal [&_p]:mb-4 [&_ul]:list-disc" dangerouslySetInnerHTML={{ __html: news.content }} />
    </article>
  );
}

export function MitiEvents({ events }: { events: Paginated<MitiEvent> }) {
  const { t } = useTranslation();

  return (
    <>
      <PageTitle subtitle={t('miti.events.subtitle')}>{t('miti.events.title')}</PageTitle>
      <MitiNav />
      {events.data.length === 0 ? (
        <EmptyState icon={CalendarDays} title={t('miti.events.empty')} />
      ) : (
        <ul className="space-y-3">
          {events.data.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </ul>
      )}
      <Pager links={events.links} className="mt-6" />
      <p className="mt-6 text-sm text-muted">
        <Badge tone="muted" size="sm">UTC+5</Badge> {t('miti.events.timezone')}
      </p>
    </>
  );
}
