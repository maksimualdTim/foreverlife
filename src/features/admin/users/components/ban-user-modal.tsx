'use client';

import { useState } from 'react';

import { Modal, toast } from '@heroui/react';
import { useRouter } from 'next/navigation';
import { Lock, LockOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';

import { Button } from '@/components/ui/button';
import { IconTile } from '@/components/ui/icon-tile';

import type { AdminUser } from '../types';

type Props = {
  user: AdminUser | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function BanUserModal({ user, isOpen, onOpenChange }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const [processing, setProcessing] = useState(false);

  if (!user) {
    return null;
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');

  const submit = () => {
    setProcessing(true);
    const request = user.isBanned
      ? api.delete(`admin/users/${user.id}/ban`)
      : api.post(`admin/users/${user.id}/ban`);

    request
      .then(() => {
        if (user.isBanned) {
          toast.success(t('admin.users.banModal.unbanned'));
        } else {
          toast.warning(t('admin.users.banModal.banned'));
        }

        onOpenChange(false);
        router.refresh();
      })
      .catch(() => toast.danger(t('admin.common.actionFailed')))
      .finally(() => setProcessing(false));
  };

  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <Modal.Container placement="center" size="md">
          <Modal.Dialog className="rounded-card bg-white p-0 sm:max-w-md">
            <Modal.CloseTrigger aria-label={t('admin.common.close')} />

            <Modal.Header className="px-5 pt-6 sm:px-6">
              {user.isBanned ? (
                <IconTile icon={LockOpen} />
              ) : (
                <span
                  aria-hidden="true"
                  className="inline-flex size-12 items-center justify-center rounded-[0.875rem] bg-red-50 text-red-700"
                >
                  <Lock size={24} strokeWidth={1.75} />
                </span>
              )}
              <Modal.Heading className="mt-4 text-2xl font-extrabold tracking-tight text-ink">
                {user.isBanned
                  ? t('admin.users.banModal.unbanTitle')
                  : t('admin.users.banModal.banTitle')}
              </Modal.Heading>
            </Modal.Header>

            <Modal.Body className="px-5 py-3 sm:px-6">
              <div className="rounded-control bg-canvas px-4 py-3">
                <p className="font-bold text-ink">{fullName}</p>
                <p className="text-[15px] text-muted">
                  {t('admin.shell.publicId', { id: user.id })} · {user.phone}
                </p>
              </div>
              <p className="mt-4 text-[15px] leading-6 text-muted">
                {user.isBanned
                  ? t('admin.users.banModal.unbanText')
                  : t('admin.users.banModal.banText')}
              </p>
            </Modal.Body>

            <Modal.Footer className="flex flex-col-reverse gap-2 px-5 pb-6 sm:flex-row sm:justify-end sm:px-6">
              <Button
                variant="ghost"
                disabled={processing}
                onClick={() => onOpenChange(false)}
              >
                {t('admin.common.cancel')}
              </Button>
              {user.isBanned ? (
                <Button disabled={processing} onClick={submit}>
                  {t('admin.users.unban')}
                </Button>
              ) : (
                <button
                  type="button"
                  disabled={processing}
                  onClick={submit}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-red-700 px-5 text-[15px] font-bold text-white transition-colors hover:bg-red-800 disabled:opacity-50"
                >
                  {t('admin.users.ban')}
                </button>
              )}
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
