import type { AriaAttributes, MouseEvent, ReactNode } from 'react';

import Link from '@/components/link';

type ShellLinkProps = AriaAttributes & {
  href: string;
  className?: string;
  title?: string;
  children?: ReactNode;
  onClick?: (event: MouseEvent<Element>) => void;
};

/** Navigation link of the website chrome. */
export function ShellLink({ href, ...props }: ShellLinkProps) {
  return <Link href={href} {...props} />;
}
