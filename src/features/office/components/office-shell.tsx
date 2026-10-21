import type { ReactNode } from 'react';

/**
 * Admin screens get their chrome (AdminShell) from the /office/admin layout;
 * this wrapper only keeps their markup unchanged.
 */
export function OfficeShell({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
