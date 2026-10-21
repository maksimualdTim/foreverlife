'use client';

import { Check, ShieldCheck, Wrench } from 'lucide-react';
import Link from '@/components/link';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { BrandLoop } from '@/components/ui/brand-loop';
import { buttonClass } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';
import { BLANK_PIXEL, brandPhoto } from '@/features/auth/brand-media';
import { LanguageSwitch } from '@/layouts/app-shell/language-switch';

type Props = {
  message: string;
};

/** Shown to partners while the office is closed for maintenance. */
export default function MaintenancePage({ message }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <div className="flex min-h-dvh flex-col bg-canvas">
        <header className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-3 px-4 sm:h-20 sm:px-8">
          <Logo className="h-9 sm:h-10" />
          <LanguageSwitch size="sm" />
        </header>

        <main
          id="main"
          className="mx-auto grid w-full max-w-[1200px] flex-1 items-center gap-10 px-4 pt-4 pb-12 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)] lg:gap-14 lg:py-12"
        >
          <section className="max-w-2xl">
            <Badge tone="gold">
              <Wrench aria-hidden="true" size={15} strokeWidth={2} />
              {t('maintenance.eyebrow')}
            </Badge>

            <h1 className="mt-5 text-[2.5rem] leading-[1.1] font-extrabold tracking-[-0.02em] text-ink lg:text-[3.5rem] lg:leading-[1.05]">
              {t('maintenance.heading')}
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-7 text-muted">
              {t('maintenance.description')}
            </p>

            <section
              aria-labelledby="maintenance-message-title"
              className="mt-7 rounded-card border border-line bg-white p-5 sm:p-6"
            >
              <h2
                id="maintenance-message-title"
                className="flex items-center gap-2 text-[15px] font-bold text-primary-deep"
              >
                <Wrench aria-hidden="true" size={18} strokeWidth={1.75} />
                {t('maintenance.messageTitle')}
              </h2>
              <p className="mt-3 text-lg leading-7 break-words whitespace-pre-line text-ink">
                {message}
              </p>
            </section>

            <div className="mt-4 flex items-start gap-3 rounded-card bg-emerald-50 p-4 text-emerald-900">
              <ShieldCheck
                aria-hidden="true"
                size={22}
                strokeWidth={1.75}
                className="mt-0.5 shrink-0"
              />
              <div>
                <p className="text-[15px] font-bold">
                  {t('maintenance.safeTitle')}
                </p>
                <p className="mt-1 text-[15px] leading-6">
                  {t('maintenance.safeDescription')}
                </p>
              </div>
            </div>

            <Link
              href="/office"
              prefetch={false}
              className={buttonClass({
                size: 'lg',
                className: 'mt-7 w-full sm:w-auto',
              })}
            >
              {t('maintenance.retry')}
            </Link>
          </section>

          <aside
            aria-label={t('maintenance.illustrationLabel')}
            className="relative mx-auto hidden aspect-[4/5] w-full max-w-md overflow-hidden rounded-[1.75rem] bg-night text-white sm:block"
          >
            <picture className="absolute inset-0">
              <source
                media="(min-width: 640px)"
                srcSet={brandPhoto.srcSet}
                sizes="448px"
              />
              <img
                src={BLANK_PIXEL}
                width={brandPhoto.width}
                height={brandPhoto.height}
                alt=""
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-[50%_40%]"
              />
            </picture>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-night from-15% via-night/40 via-45% to-night/0"
            />
            <div className="absolute inset-x-0 bottom-0 p-8">
              <BrandLoop className="absolute -top-16 left-4 w-72 opacity-70" />
              <p className="relative flex items-center gap-2.5 text-[17px] font-medium text-white/90">
                <span
                  aria-hidden="true"
                  className="inline-flex size-7 items-center justify-center rounded-full border border-gold/50 text-gold"
                >
                  <Check size={15} strokeWidth={2.25} />
                </span>
                {t('maintenance.systemCare')}
              </p>
            </div>
          </aside>
        </main>

        <footer className="mx-auto flex w-full max-w-[1200px] flex-col gap-1 border-t border-line px-4 py-5 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© Forever Life</span>
          <span>{t('maintenance.footer')}</span>
        </footer>
      </div>
    </>
  );
}
