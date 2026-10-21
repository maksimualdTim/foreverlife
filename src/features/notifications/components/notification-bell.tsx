'use client';

import { useEffect, useRef, useState } from 'react';

import type { TFunction } from 'i18next';

import { officeDayLabel, officeTime } from '@/features/office/lib/period';
import { useFormatters } from '@/lib/format';

import { Bell, BellOff, CheckCheck } from 'lucide-react';

import { Popover, Spinner } from '@heroui/react';

import { useRouter } from 'next/navigation';

import { useTranslation } from 'react-i18next';

import { defaultLocale, isLocale } from '@/i18n/config';

import { useNotifications } from '../hooks/use-notifications';

import type { OfficeNotification } from '../types';

export function NotificationBell() {
  const { t, i18n } = useTranslation();
  const router = useRouter();

  const locale = isLocale(i18n.resolvedLanguage)
    ? i18n.resolvedLanguage
    : defaultLocale;

  const [isOpen, setIsOpen] = useState(false);
  const [readFailed, setReadFailed] = useState(false);

  const {
    notifications,
    unreadCount,

    isLoading,
    isLoadingMore,

    hasMore,
    error,

    loadUnreadCount,
    loadInitial,
    loadMore,

    markAsRead,
    markAllAsRead,
  } = useNotifications();

  useEffect(() => {
    void loadUnreadCount();
  }, [loadUnreadCount]);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);

    if (open) {
      setReadFailed(false);
      void loadInitial();
    }
  };

  const handleNotificationClick = async (notification: OfficeNotification) => {
    if (!notification.isRead) {
      try {
        await markAsRead(notification.id);
      } catch {
        setReadFailed(true);
        return;
      }
    }

    if (notification.actionUrl) {
      setIsOpen(false);

      router.push(notification.actionUrl);
    }
  };

  return (
    <Popover isOpen={isOpen} onOpenChange={handleOpenChange}>
      <Popover.Trigger
        tabIndex={0}
        aria-label={t('office.notifications.open')}
        className={[
          'relative',
          'inline-flex size-11',
          'shrink-0',
          'items-center justify-center',
          'rounded-xl',

          'text-ink',
          'transition-colors duration-150',

          'hover:bg-lavender-soft',
          'hover:text-primary',

          isOpen ? 'bg-lavender-soft text-primary' : '',
        ].join(' ')}
      >
        <Bell aria-hidden="true" size={22} strokeWidth={1.75} />

        {unreadCount > 0 && <UnreadBadge count={unreadCount} />}
      </Popover.Trigger>

      <Popover.Content
        placement="bottom end"
        className="w-[calc(100vw-24px)] max-w-[400px] overflow-hidden rounded-card border border-line bg-surface shadow-float sm:w-[390px]"
      >
        <Popover.Dialog className="flex max-h-[min(560px,calc(100vh-120px))] flex-col p-0 outline-none">
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-4 py-4">
            <div className="min-w-0">
              <Popover.Heading className="text-lg font-bold text-ink">
                {t('office.notifications.title')}
              </Popover.Heading>

              {unreadCount > 0 && (
                <p className="mt-0.5 text-sm text-muted">
                  {t('office.notifications.unreadCount', {
                    count: unreadCount,
                  })}
                </p>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                aria-label={t('office.notifications.markAllRead')}
                onClick={() => {
                  void markAllAsRead().catch(() => setReadFailed(true));
                }}
                className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-control px-2.5 text-sm font-bold text-primary transition-colors hover:bg-lavender-soft"
              >
                <CheckCheck size={15} strokeWidth={1.8} />

                <span className="hidden sm:inline">
                  {t('office.notifications.markAllRead')}
                </span>
              </button>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {readFailed && (
              <p role="alert" className="px-4 py-3 text-sm text-red-700">
                {t('ui.connectionError')}
              </p>
            )}
            {isLoading ? (
              <NotificationLoading />
            ) : error && notifications.length === 0 ? (
              <NotificationError
                message={t('office.notifications.loadError')}
                retryLabel={t('office.notifications.retry')}
                onRetry={() => {
                  void loadInitial();
                }}
              />
            ) : notifications.length === 0 ? (
              <NotificationEmpty />
            ) : (
              <>
                {notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    locale={locale}
                    onClick={() => {
                      void handleNotificationClick(notification);
                    }}
                  />
                ))}

                <InfiniteScrollTrigger
                  enabled={isOpen && hasMore && !isLoadingMore}
                  onLoadMore={loadMore}
                />

                {isLoadingMore && (
                  <div className="flex items-center justify-center py-5">
                    <Spinner size="sm" />
                  </div>
                )}

                {!hasMore && (
                  <div className="px-4 py-4 text-center text-sm text-muted">
                    {t('office.notifications.end')}
                  </div>
                )}
              </>
            )}
          </div>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

function UnreadBadge({ count }: { count: number }) {
  useTranslation();
  return (
    <span className="absolute top-0 right-0 flex min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-red-600 px-1 text-[10px] leading-[14px] font-bold text-white">
      {count > 99 ? '99+' : count}
    </span>
  );
}

function NotificationItem({
  notification,
  locale,
  onClick,
}: {
  notification: OfficeNotification;

  locale: string;

  onClick: () => void;
}) {
  const { t } = useTranslation();
  const { units } = useFormatters();

  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'relative',

        'flex w-full',
        'gap-3',

        'border-b border-line',

        'px-4 py-3.5',

        'text-left',
        'transition-colors',

        notification.isRead
          ? 'bg-surface hover:bg-canvas'
          : 'bg-lavender-soft hover:bg-lavender',
      ].join(' ')}
    >
      <div className="flex w-2 shrink-0 justify-center pt-2">
        {!notification.isRead && (
          <span className="size-2 rounded-full bg-primary" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div
          className={[
            'text-sm',
            'leading-5',
            'text-ink',

            notification.isRead ? 'font-medium' : 'font-bold',
          ].join(' ')}
        >
          {notification.fundsReceived
            ? t('office.notifications.receivedTitle')
            : notification.title}
        </div>

        <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted">
          {notification.fundsReceived
            ? t('office.notifications.receivedMessage', {
                sender: notification.fundsReceived.sender,
                amount: units(notification.fundsReceived.amount),
              })
            : notification.message}
        </p>

        <div className="mt-2 text-xs text-muted">
          {formatNotificationDate(notification.createdAt, t)}
        </div>
      </div>
    </button>
  );
}

function NotificationLoading() {
  useTranslation();
  return (
    <div>
      {Array.from({
        length: 5,
      }).map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse gap-3 border-b border-line px-4 py-4"
        >
          <div className="mt-2 size-2 shrink-0 rounded-full bg-line" />

          <div className="flex-1">
            <div className="h-4 w-2/3 rounded bg-line" />

            <div className="mt-2 h-3 w-full rounded bg-lavender-soft" />

            <div className="mt-1.5 h-3 w-4/5 rounded bg-lavender-soft" />

            <div className="mt-3 h-2.5 w-20 rounded bg-lavender-soft" />
          </div>
        </div>
      ))}
    </div>
  );
}

function NotificationEmpty() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center px-8 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-lavender text-primary">
        <BellOff size={22} strokeWidth={1.7} />
      </div>

      <div className="mt-4 text-[15px] font-bold text-ink">
        {t('office.notifications.emptyTitle')}
      </div>

      <p className="mt-1 max-w-[240px] text-sm leading-5 text-muted">
        {t('office.notifications.emptyDescription')}
      </p>
    </div>
  );
}

function NotificationError({
  message,
  retryLabel,
  onRetry,
}: {
  message: string;

  retryLabel: string;

  onRetry: () => void;
}) {
  useTranslation();
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center px-8 text-center">
      <div role="alert" className="text-sm text-red-700">
        {message}
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="mt-3 min-h-10 rounded-control px-3 text-sm font-bold text-primary hover:bg-lavender-soft"
      >
        {retryLabel}
      </button>
    </div>
  );
}

function InfiniteScrollTrigger({
  enabled,
  onLoadMore,
}: {
  enabled: boolean;

  onLoadMore: () => void | Promise<void>;
}) {
  useTranslation();
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!enabled || !ref.current) {
      return;
    }

    const element = ref.current;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) {
          return;
        }

        void onLoadMore();
      },
      {
        rootMargin: '150px 0px',
      },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [enabled, onLoadMore]);

  return <div ref={ref} className="h-px" aria-hidden="true" />;
}

function formatNotificationDate(value: string, t: TFunction): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return `${officeDayLabel(date, t)}, ${officeTime(date)}`;
}
