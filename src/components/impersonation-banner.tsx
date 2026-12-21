'use client';

import { useState } from 'react';

import { LogOut, ScanFace } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { useSession } from '@/lib/session/context';

/** Gold strip shown while an administrator or a manager is signed in as a partner. */
export default function ImpersonationBanner() {
  const { t } = useTranslation();
  const { impersonation } = useSession();
  const [leaving, setLeaving] = useState(false);

  if (!impersonation?.active || !impersonation.user) {
    return null;
  }

  const user = impersonation.user;

  const leave = () => {
    setLeaving(true);
    // The gateway swaps the token pair; a full load resets every screen.
    api
      .post('impersonation/leave')
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load picks up the swapped session cookies
      .then(() => window.location.assign('/office/admin/users'))
      .catch(() => setLeaving(false));
  };

  return (
    <aside
      aria-label={t('admin.impersonation.label')}
      className="relative z-40 border-b border-gold/40 bg-gold-soft px-3 py-2 sm:px-6"
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 text-[15px] text-ink">
          <ScanFace
            aria-hidden="true"
            size={20}
            strokeWidth={1.75}
            className="shrink-0 text-[#8a5a0b]"
          />
          <span className="min-w-0 truncate">
            <span className="hidden sm:inline">
              {t('admin.impersonation.signedInAs')}{' '}
            </span>
            <strong className="font-bold">
              {user.firstName} {user.lastName}
            </strong>{' '}
            <span className="text-muted">({user.publicId})</span>
          </span>
        </p>

        <button
          type="button"
          onClick={leave}
          disabled={leaving}
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-white px-3 text-sm font-bold text-primary-deep shadow-card transition-colors hover:bg-lavender-soft disabled:opacity-60 sm:px-4"
        >
          <LogOut aria-hidden="true" size={17} strokeWidth={1.75} />
          <span className="sr-only sm:not-sr-only">
            {t('admin.impersonation.leave')}
          </span>
        </button>
      </div>
    </aside>
  );
}
