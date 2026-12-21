'use client';

import { useEffect } from 'react';

import { Modal, toast } from '@heroui/react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { useApiForm } from '@/lib/forms/use-api-form';

import { Button } from '@/components/ui/button';
import { SelectField, TextField } from '@/features/auth/components/form-field';
import type { UserRole } from '@/features/office/types';
import { useSession } from '@/lib/session/context';

import { USER_ROLES } from '../labels';
import type { AdminUser } from '../types';

type Props = {
  user: AdminUser | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

type EditUserForm = {
  first_name: string;
  last_name: string;
  phone: string;
  role: UserRole;
};

export default function EditUserModal({ user, isOpen, onOpenChange }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const canChangeRole = useSession().user?.role === 'admin';
  const {
    data,
    setData,
    patch,
    processing,
    errors,
    clearErrors,
    reset,
    transform,
  } = useApiForm<EditUserForm>({
    first_name: '',
    last_name: '',
    phone: '',
    role: 'partner',
  });

  useEffect(() => {
    if (!user) {
      return;
    }

    clearErrors();
    setData({
      first_name: user.firstName,
      last_name: user.lastName,
      phone: user.phone,
      role: user.role,
    });
  }, [user]);

  if (!user) {
    return null;
  }

  // Laravel refuses a role from anyone but an administrator.
  transform(({ role, ...account }) =>
    canChangeRole ? { ...account, role } : account,
  );

  const submit = () => {
    void patch(`admin/users/${user.id}`, {
      onSuccess: () => {
        router.refresh();
        toast.success(t('admin.users.editModal.saved'));
        onOpenChange(false);
        reset();
      },
    });
  };

  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <Modal.Container placement="center" size="md">
          <Modal.Dialog className="rounded-card bg-white p-0 sm:max-w-lg">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                submit();
              }}
              noValidate
            >
              <Modal.CloseTrigger aria-label={t('admin.common.close')} />

              <Modal.Header className="px-5 pt-5 sm:px-6 sm:pt-6">
                <Modal.Heading className="text-2xl font-extrabold tracking-tight text-ink">
                  {t('admin.users.editModal.title')}
                </Modal.Heading>
                <p className="mt-1 text-[15px] text-muted">
                  {t('admin.shell.publicId', { id: user.id })}
                </p>
              </Modal.Header>

              <Modal.Body className="flex flex-col gap-4 px-5 py-4 sm:px-6">
                <TextField
                  label={t('admin.users.editModal.firstName')}
                  value={data.first_name}
                  onChange={(event) =>
                    setData('first_name', event.target.value)
                  }
                  autoComplete="off"
                  required
                  error={errors.first_name}
                />
                <TextField
                  label={t('admin.users.editModal.lastName')}
                  value={data.last_name}
                  onChange={(event) => setData('last_name', event.target.value)}
                  autoComplete="off"
                  required
                  error={errors.last_name}
                />
                <TextField
                  label={t('admin.users.editModal.phone')}
                  type="tel"
                  inputMode="tel"
                  placeholder="+998901234567"
                  value={data.phone}
                  onChange={(event) => setData('phone', event.target.value)}
                  autoComplete="off"
                  required
                  error={errors.phone}
                />
                {canChangeRole && (
                  <SelectField
                    label={t('admin.users.editModal.role')}
                    value={data.role}
                    onChange={(event) =>
                      setData('role', event.target.value as UserRole)
                    }
                    error={errors.role}
                  >
                    {USER_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {t(`admin.roles.${role}`)}
                      </option>
                    ))}
                  </SelectField>
                )}
              </Modal.Body>

              <Modal.Footer className="flex flex-col-reverse gap-2 px-5 pb-5 sm:flex-row sm:justify-end sm:px-6 sm:pb-6">
                <Button
                  variant="ghost"
                  disabled={processing}
                  onClick={() => onOpenChange(false)}
                >
                  {t('admin.common.cancel')}
                </Button>
                <Button type="submit" disabled={processing}>
                  {processing
                    ? t('admin.common.saving')
                    : t('admin.common.save')}
                </Button>
              </Modal.Footer>
            </form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
