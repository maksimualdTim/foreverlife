import type { Metadata } from 'next';
import type { ReactNode } from 'react';

/** The partner office is private: never indexed (robots.txt disallows it too). */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function OfficeLayout({ children }: { children: ReactNode }) {
  return children;
}
