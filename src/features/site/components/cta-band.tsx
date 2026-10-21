import type { ReactNode } from 'react';

import { h2Class } from '../typography';
import { Band } from './band';

/** Dark closing band before the footer: statement + actions (+ extra row). */
export function CtaBand({
  id,
  title,
  actions,
  children,
}: {
  id?: string;
  title: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  const headingId = `${id ?? 'cta'}-title`;

  return (
    <Band
      tone="night"
      id={id}
      labelledBy={headingId}
      className="mt-10 lg:mt-16"
    >
      <div className="grid gap-8 py-20 lg:grid-cols-12 lg:items-end lg:py-28">
        <h2 id={headingId} className={`${h2Class} lg:col-span-8`}>
          {title}
        </h2>
        {actions && (
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            {actions}
          </div>
        )}
      </div>
      {children}
    </Band>
  );
}
