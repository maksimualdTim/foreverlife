'use client';

import { useState } from 'react';

import { toast } from '@heroui/react';
import { LogIn, Lock, LockOpen, Pencil, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { useSession } from '@/lib/session/context';

import { buttonClass } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';

import type { AdminUser } from '../types';

type Props = {
  user: AdminUser;
  onEdit: (user: AdminUser) => void;
  onBan: (user: AdminUser) => void;
  /** «icons» for table rows, «card» for the mobile cards. */
  layout?: 'icons' | 'card';
  size?: 'sm' | 'md';
};

function IconAction({
  icon: Icon,
  label,
  tone = 'default',
  size = 'md',
  disabled,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  tone?: 'default' | 'danger' | 'primary';
  size?: 'sm' | 'md';
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex shrink-0 items-center justify-center border transition-colors disabled:opacity-50',
        size === 'sm' ? 'size-9 rounded-[0.625rem]' : 'size-11 rounded-control',
        tone === 'danger' &&
          'border-red-100 bg-red-50 text-red-700 hover:bg-red-100',
        tone === 'primary' &&
          'border-line-strong bg-lavender text-primary hover:bg-lavender-soft',
        tone === 'default' &&
          'border-line bg-white text-ink hover:border-line-strong hover:text-primary',
      )}
    >
      <Icon
        aria-hidden="true"
        size={size === 'sm' ? 18 : 20}
        strokeWidth={1.75}
      />
      <span className="sr-only">{label}</span>
    </button>
  );
}

export default function UserActions({
  user,
  onEdit,
  onBan,
  layout = 'icons',
  size = 'md',
}: Props) {
  const { t } = useTranslation();
  const [impersonating, setImpersonating] = useState(false);
  const isAdmin = useSession().user?.role === 'admin';
  const fullName = `${user.firstName} ${user.lastName}`.trim();

  // Managers work with partner accounts only.
  if (!isAdmin && user.role !== 'partner') {
    return null;
  }

  const impersonate = () => {
    setImpersonating(true);
    // The gateway swaps the token pair; a full load opens the partner's office.
    api
      .post(`admin/users/${user.id}/impersonate`)
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load picks up the swapped session cookies
      .then(() => window.location.assign('/office'))
      .catch(() => {
        setImpersonating(false);
        toast.danger(t('admin.users.impersonateFailed'));
      });
  };

  const impersonateLabel = user.isBanned
    ? t('admin.users.inspect')
    : t('admin.users.impersonate');
  const banLabel = user.isBanned
    ? t('admin.users.unban')
    : t('admin.users.ban');

  if (layout === 'card') {
    return (
      <div
        role="group"
        aria-label={t('admin.users.actionsFor', { name: fullName })}
        className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-2"
      >
        <button
          type="button"
          onClick={impersonate}
          disabled={impersonating}
          title={impersonateLabel}
          className={buttonClass({
            variant: 'secondary',
            className: 'min-w-0',
          })}
        >
          <LogIn aria-hidden="true" size={19} strokeWidth={1.75} />
          <span className="truncate">
            {user.isBanned
              ? t('admin.users.inspectShort')
              : t('admin.users.impersonateShort')}
          </span>
        </button>
        <IconAction
          icon={Pencil}
          label={t('admin.users.edit')}
          onClick={() => onEdit(user)}
        />
        <IconAction
          icon={user.isBanned ? LockOpen : Lock}
          label={banLabel}
          tone={user.isBanned ? 'default' : 'danger'}
          onClick={() => onBan(user)}
        />
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={t('admin.users.actionsFor', { name: fullName })}
      className="flex items-center gap-1"
    >
      <IconAction
        icon={LogIn}
        label={impersonateLabel}
        tone="primary"
        size={size}
        disabled={impersonating}
        onClick={impersonate}
      />
      <IconAction
        icon={Pencil}
        label={t('admin.users.edit')}
        size={size}
        onClick={() => onEdit(user)}
      />
      <IconAction
        icon={user.isBanned ? LockOpen : Lock}
        label={banLabel}
        tone={user.isBanned ? 'default' : 'danger'}
        size={size}
        onClick={() => onBan(user)}
      />
    </div>
  );
}
