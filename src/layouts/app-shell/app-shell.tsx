'use client';

import { type ReactNode, useCallback, useState } from 'react';

import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

import ImpersonationBanner from '@/components/impersonation-banner';
import { usePathname } from '@/hooks/use-pathname';
import { signOut } from '@/lib/auth/sign-out';
import { useSession } from '@/lib/session/context';

import { BottomNav } from './bottom-nav';
import { CabinetSidebar } from './cabinet-sidebar';
import { MenuDrawer } from './menu-drawer';
import { shellTabs } from './navigation';
import { ShellContext } from './shell-context';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

/** Localized pages are public (indexable) and get the site footer. */
const PUBLIC_PATH = /^\/(ru|uz|kk)(\/|$)/;

/** Shop pages under the localized prefix. */
const SHOP_PATH =
  /^\/(ru|uz|kk)\/(catalog|products|programs|packages|cart|checkout|favorites|orders|shopping)(\/|$)/;

/**
 * Persistent layout for the site, shop and partner office.
 * Mobile follows the mockups (burger · logo · language, bottom tab bar);
 * desktop has a site header and, inside the cabinet, a section sidebar.
 */
export default function AppShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { user, locale, telegram } = useSession();
  const pathname = usePathname();
  const tabs = shellTabs(locale);
  const isPublicPage = PUBLIC_PATH.test(pathname);
  const isShopPage = SHOP_PATH.test(pathname);
  const isSitePage = isPublicPage && !isShopPage;
  const isStaff = user !== null && user.role !== 'partner';
  const hasSidebar =
    user !== null && !isStaff && (pathname.startsWith('/office') || isShopPage);

  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const logout = useCallback(() => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    void signOut().finally(() => setIsLoggingOut(false));
  }, [isLoggingOut]);

  return (
    <ShellContext.Provider value>
      <a
        href="#main"
        className="sr-only z-50 rounded-xl bg-white px-4 py-3 font-bold text-primary shadow-float focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('shell.skipToContent')}
      </a>

      <div className="flex min-h-dvh flex-col bg-canvas">
        {/* Banner and header stick together so they never overlap. */}
        <div className="sticky top-0 z-30">
          <ImpersonationBanner />
          <SiteHeader
            pathname={pathname}
            menuOpen={menuOpen}
            onOpenMenu={() => setMenuOpen(true)}
          />
        </div>

        <div
          className={
            hasSidebar
              ? 'mx-auto flex w-full max-w-[1320px] flex-1 gap-8 px-4 sm:px-6 lg:px-8 lg:pt-8'
              : cn(
                  'mx-auto flex w-full max-w-[1200px] flex-1 px-4 sm:px-6 lg:px-8',
                  !isSitePage && 'lg:pt-6',
                )
          }
        >
          {hasSidebar && (
            <CabinetSidebar
              pathname={pathname}
              isLoggingOut={isLoggingOut}
              onLogout={logout}
            />
          )}

          <main
            id="main"
            tabIndex={-1}
            className={cn(
              'min-w-0 flex-1 outline-none lg:pt-0',
              !isSitePage && 'pt-2',
              isPublicPage ? 'pb-0' : 'pb-32 lg:pb-12',
            )}
          >
            {children}
          </main>
        </div>

        {isPublicPage && !telegram && <SiteFooter flush={isSitePage} />}
      </div>

      <BottomNav tabs={tabs} pathname={pathname} />

      <MenuDrawer
        open={menuOpen}
        onClose={closeMenu}
        pathname={pathname}
        isStaff={isStaff}
        isLoggingOut={isLoggingOut}
        onLogout={logout}
      />
    </ShellContext.Provider>
  );
}
