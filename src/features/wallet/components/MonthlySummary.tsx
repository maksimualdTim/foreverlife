import { ArrowDown, ArrowUp, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { IconTile } from '@/components/ui/icon-tile';
import { StatColumns } from '@/components/ui/stat-list';
import { Panel } from '@/features/office/components/panel';
import { useMonthLabel } from '@/features/office/lib/period';
import { useFormatters } from '@/lib/format';

type Props = {
  income: string;
  expense: string;
  /** First day of the month, «2026-10-01» (Tashkent). */
  from: string;
};

/** Sent / received totals of the current month. */
export function MonthlySummary({ income, expense, from }: Props) {
  const { t } = useTranslation();
  const { units } = useFormatters();
  const monthLabel = useMonthLabel();
  const [year = '', month = ''] = from.split('-');

  return (
    <Panel
      as="section"
      aria-labelledby="month-summary-title"
      className="flex flex-col lg:p-7"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2
          id="month-summary-title"
          className="text-lg font-bold text-ink sm:text-xl"
        >
          {t('cabinet.balance.monthTotals')}
        </h2>
        {month && (
          <Badge tone="lavender" size="sm">
            {monthLabel(Number(month), Number(year))}
          </Badge>
        )}
      </div>
      <StatColumns
        className="lg:my-auto"
        items={[
          {
            label: (
              <TileLabel icon={ArrowUp} text={t('cabinet.balance.sent')} />
            ),
            value: units(expense),
          },
          {
            label: (
              <TileLabel
                icon={ArrowDown}
                text={t('cabinet.balance.received')}
              />
            ),
            value: units(income),
          },
        ]}
      />
    </Panel>
  );
}

/** Icon tile above the label, kept inside <dt> so the list stays valid. */
function TileLabel({ icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <span className="flex flex-col items-center gap-2.5">
      <IconTile icon={icon} />
      {text}
    </span>
  );
}
