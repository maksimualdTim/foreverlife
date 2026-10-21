import { ActivityVolumes } from '@/features/commerce/components';
import { formatOfficeDay } from '@/features/office/lib/period';
import {
  CalendarDays,
  CircleUserRound,
  Network,
  UserRound,
  type LucideIcon,
} from 'lucide-react';

import { Modal } from '@heroui/react';

import { useTranslation } from 'react-i18next';

import { IconTile } from '@/components/ui/icon-tile';

import type { PartnerTreeNode } from '../types';

import type { PartnerStatusCode } from '@/features/partner-status/types';

import getStatusIconUrl from '../lib/get-status-icon-url';

type PartnerDetailsModalProps = {
  partner: PartnerTreeNode | null;

  isOpen: boolean;

  onClose: () => void;
};

function formatDate(value: string | null): string {
  return value ? formatOfficeDay(value) : '—';
}

function getFullName(partner: PartnerTreeNode): string {
  return `${partner.firstName} ${partner.lastName}`.trim();
}

export function PartnerDetailsModal({
  partner,
  isOpen,
  onClose,
}: PartnerDetailsModalProps) {
  const { t } = useTranslation();

  if (!partner) {
    return null;
  }

  const fullName = getFullName(partner);

  return (
    <Modal.Backdrop
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      variant="blur"
    >
      <Modal.Container placement="center" size="lg">
        <Modal.Dialog className="overflow-hidden rounded-card border border-line bg-surface shadow-float">
          <Modal.CloseTrigger aria-label={t('office.tree.close')} />

          <Modal.Header className="border-b border-line px-5 py-5 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-full bg-lavender text-primary"
              >
                <UserRound size={22} strokeWidth={1.75} />
              </span>

              <div className="min-w-0">
                <Modal.Heading className="text-xl leading-tight font-extrabold break-words text-ink">
                  {fullName}
                </Modal.Heading>

                <p className="mt-0.5 text-sm text-muted">
                  ID: {partner.publicId}
                </p>
              </div>
            </div>
          </Modal.Header>

          <Modal.Body className="max-h-[70vh] overflow-y-auto px-5 py-5 sm:px-6">
            <ActivityVolumes
              activity={partner.activity}
              period={
                partner.activity
                  ? {
                      starts_at: partner.activity.period_start,
                      ends_at: partner.activity.period_end,
                    }
                  : undefined
              }
              rankVolumes={partner.rankVolumes}
            />
            <div aria-hidden="true" className="my-5 h-px bg-line" />

            <div className="space-y-1">
              <DetailsRow icon={CircleUserRound} label={t('ui.status')}>
                <PartnerStatus
                  name={partner.status.name}
                  code={partner.status.code}
                />
              </DetailsRow>

              <DetailsRow
                icon={Network}
                label={t('office.tree.sponsor')}
                value={
                  partner.sponsorPublicId !== null
                    ? String(partner.sponsorPublicId)
                    : '—'
                }
              />

              <DetailsRow
                icon={CalendarDays}
                label={t('office.tree.regDate')}
                value={formatDate(partner.registeredAt)}
              />
            </div>
          </Modal.Body>

          <Modal.Footer className="border-t border-line px-5 py-4 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-12 items-center justify-center rounded-control bg-primary px-6 text-[15px] font-bold text-white transition-colors duration-200 hover:bg-primary-hover active:bg-primary-active"
            >
              {t('office.tree.close')}
            </button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

type DetailsRowProps = {
  icon: LucideIcon;

  label: string;

  value?: string;

  children?: React.ReactNode;
};

function DetailsRow({ icon: Icon, label, value, children }: DetailsRowProps) {
  return (
    <div className="flex min-h-14 items-center gap-3 py-2">
      <IconTile icon={Icon} size="sm" />

      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted">{label}</p>

        {children ?? (
          <p className="mt-0.5 truncate text-[15px] font-bold text-ink">
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

function PartnerStatus({
  name,
  code,
}: {
  name: string;

  code: PartnerStatusCode;
}) {
  const { t } = useTranslation();
  if (!name) {
    return <p className="mt-0.5 text-[15px] font-bold text-ink">—</p>;
  }

  const iconUrl = getStatusIconUrl(code);

  return (
    <div className="mt-1 flex items-center gap-2">
      {iconUrl && (
        <img
          src={iconUrl}
          alt=""
          aria-hidden="true"
          className="size-5 shrink-0 object-contain"
        />
      )}

      <span className="text-[15px] font-bold text-ink">
        {t(`office.status.ranks.${code}`)}
      </span>
    </div>
  );
}
