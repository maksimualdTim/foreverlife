'use client';

import { buttonClass } from '@/components/ui/button';
import { localized } from '@/features/site/paths';
import { Panel } from '@/features/office/components/panel';
import { ShellLink } from '@/layouts/app-shell/shell-link';
import type { Locale } from '@/i18n/config';

type Props = {
  locale: Locale;
  content: {
    title: string;
    description: string;
    home: string;
    catalog: string;
  };
};

/** A missing record inside the office or admin panel: the shell stays in place. */
export default function OfficeNotFound({ locale, content }: Props) {
  return (
    <Panel
      as="section"
      padding="lg"
      className="flex flex-col items-start gap-4"
    >
      <p className="text-sm text-muted">404</p>
      <h1 className="text-2xl font-semibold text-ink">{content.title}</h1>
      <p className="max-w-xl text-muted">{content.description}</p>
      <div className="flex flex-wrap gap-3">
        <ShellLink href={localized(locale)} className={buttonClass()}>
          {content.home}
        </ShellLink>
        <ShellLink
          href={localized(locale, '/catalog')}
          className={buttonClass({ variant: 'outline' })}
        >
          {content.catalog}
        </ShellLink>
      </div>
    </Panel>
  );
}
