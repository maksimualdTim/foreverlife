import type { ReactNode } from 'react';

import AppShell from '@/layouts/app-shell/app-shell';

/** Website, shop and partner office share the site header and navigation. */
export default function ShellLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
