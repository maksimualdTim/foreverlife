import { Network, UserRoundCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { IconTile } from '@/components/ui/icon-tile';
import { Panel } from '@/features/office/components/panel';

export function TreeNotPlaced() {
  const { t } = useTranslation();

  return (
    <section className="flex min-h-[60dvh] items-center justify-center py-6">
      <Panel
        padding="lg"
        className="w-full max-w-xl text-center"
        aria-labelledby="tree-not-placed-title"
      >
        <IconTile icon={Network} size="lg" className="mx-auto" />

        <h1
          id="tree-not-placed-title"
          className="mt-5 text-2xl leading-tight font-extrabold tracking-tight text-ink sm:text-[1.75rem]"
        >
          {t('ui.notPlaced')}
        </h1>

        <p className="mx-auto mt-3 max-w-md text-[15px] leading-6 text-muted">
          {t('ui.notPlacedDescription')}
        </p>

        <div className="mx-auto mt-7 flex max-w-md items-start gap-3 rounded-control bg-gold-soft px-4 py-3 text-left">
          <UserRoundCheck
            aria-hidden="true"
            size={20}
            strokeWidth={1.75}
            className="mt-0.5 shrink-0 text-[#8a5a0b]"
          />

          <div>
            <p className="text-[15px] font-bold text-ink">
              {t('ui.nextSteps')}
            </p>

            <p className="mt-1 text-sm leading-5 text-ink/75">
              {t('ui.contactSponsor')}
            </p>
          </div>
        </div>
      </Panel>
    </section>
  );
}
