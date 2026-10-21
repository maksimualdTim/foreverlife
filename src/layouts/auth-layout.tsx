'use client';

import type { ReactNode } from 'react';

import { useTranslation } from 'react-i18next';

import { BrandLoop } from '@/components/ui/brand-loop';
import { Logo } from '@/components/ui/logo';
import { useSession } from '@/lib/session/context';
import { BLANK_PIXEL, brandPhoto } from '@/features/auth/brand-media';
import { LanguageSwitch } from '@/layouts/app-shell/language-switch';
import { ShellLink } from '@/layouts/app-shell/shell-link';

/**
 * Sign-in, registration and password recovery: a clean white form column
 * (the whole screen on mobile) and, on desktop, the night band with the
 * brand photography.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { locale } = useSession();

  return (
    <>
      <div className="min-h-dvh bg-white lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex min-h-dvh flex-col px-4 sm:px-8 lg:px-12 xl:px-20">
          <header className="flex h-16 items-center justify-between gap-3 sm:h-20">
            <ShellLink
              href={`/${locale}`}
              aria-label={t('auth.layout.home')}
              className="rounded-lg"
            >
              <Logo className="h-9 sm:h-10" />
            </ShellLink>
            <LanguageSwitch size="sm" />
          </header>

          <main
            id="main"
            className="mx-auto flex w-full max-w-[420px] flex-1 flex-col pt-6 pb-12 lg:justify-center lg:py-16"
          >
            {children}
          </main>

          <footer className="py-6 text-sm text-muted">© Forever Life</footer>
        </div>

        <BrandPanel />
      </div>
    </>
  );
}

function BrandPanel() {
  const { t } = useTranslation();

  return (
    <aside className="relative hidden overflow-hidden bg-night text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:justify-between">
      {/* The 1×1 fallback keeps phones from downloading the hidden photo. */}
      <picture className="absolute inset-0">
        <source
          media="(min-width: 1024px)"
          srcSet={brandPhoto.srcSet}
          sizes="(min-width: 1280px) 52vw, 50vw"
        />
        <img
          src={BLANK_PIXEL}
          width={brandPhoto.width}
          height={brandPhoto.height}
          alt=""
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[50%_20%]"
        />
      </picture>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-night from-20% via-night/45 via-50% to-night/0"
      />

      <div className="relative p-12 xl:p-16">
        <img
          src="/logo/auth-logo.svg"
          alt=""
          width={267}
          height={74}
          className="h-auto w-40"
        />
      </div>

      <div className="relative p-12 pt-0 xl:p-16 xl:pt-0">
        <BrandLoop className="absolute -top-32 left-[30%] w-[28rem] opacity-60 xl:w-[32rem]" />
        <p className="relative max-w-lg text-5xl leading-[1.05] font-extrabold tracking-[-0.02em] xl:text-[3.5rem]">
          {t('brand.slogan')}
        </p>
        <p className="relative mt-5 max-w-md text-lg leading-8 text-white/75">
          {t('brand.description')}
        </p>
        <p className="relative mt-8 text-sm font-medium text-gold">
          {t('brand.community')}
        </p>
      </div>
    </aside>
  );
}
