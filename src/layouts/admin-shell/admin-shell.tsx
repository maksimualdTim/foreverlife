'use client';

import { useCallback, useState, type ReactNode } from 'react';

import { Toast } from '@heroui/react';
import { useTranslation } from 'react-i18next';

import ImpersonationBanner from '@/components/impersonation-banner';
import { homePath } from '@/lib/auth/home-path';
import { signOut } from '@/lib/auth/sign-out';
import { useSession } from '@/lib/session/context';
import { usePathname } from '@/hooks/use-pathname';

import { AdminHeader } from './admin-header';
import { AdminMenuDrawer } from './admin-menu-drawer';
import { AdminSidebar } from './admin-sidebar';
import { adminNavigation } from './navigation';

/**
 * Persistent layout for the admin panel (and other staff screens): the app
 * header, a light sidebar on desktop and a slide-in drawer on mobile.
 */
export default function AdminShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { user, locale } = useSession();
  const pathname = usePathname();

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

  /* The admin routes require a signed-in user; nothing to render otherwise. */
  if (!user) {
    return null;
  }

  const sections = adminNavigation(user.role, locale);

  return (
    <>
      {/* Toasts are only raised from admin screens (user edits, bans). */}
      <Toast.Provider placement="top end" maxVisibleToasts={4} />

      <a
        href="#main"
        className="sr-only z-50 rounded-xl bg-white px-4 py-3 font-bold text-primary shadow-float focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('shell.skipToContent')}
      </a>

      <AdminSidebar
        sections={sections}
        pathname={pathname}
        home={homePath(user.role)}
      />

      <div className="flex min-h-dvh flex-col bg-canvas lg:pl-72">
        <ImpersonationBanner />

        <AdminHeader
          user={user}
          menuOpen={menuOpen}
          onOpenMenu={() => setMenuOpen(true)}
          isLoggingOut={isLoggingOut}
          onLogout={logout}
        />

        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-4 pb-16 outline-none sm:px-6 lg:px-8 lg:pt-8"
        >
          {children}
        </main>
      </div>

      <AdminMenuDrawer
        open={menuOpen}
        onClose={closeMenu}
        sections={sections}
        pathname={pathname}
        user={user}
        isLoggingOut={isLoggingOut}
        onLogout={logout}
      />
    </>
  );
}
