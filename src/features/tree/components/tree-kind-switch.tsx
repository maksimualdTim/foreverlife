import { useTranslation } from 'react-i18next';

import Link from '@/components/link';
import { cn } from '@/components/ui/cn';

/** Switches between the binary and the linear (sponsorship) tree. */
export function TreeKindSwitch({ active }: { active: 'binary' | 'linear' }) {
  const { t } = useTranslation();
  const links = [
    {
      kind: 'binary',
      href: '/office/tree',
      label: t('office.linearTree.binary'),
    },
    {
      kind: 'linear',
      href: '/office/tree/linear',
      label: t('office.linearTree.linear'),
    },
  ] as const;

  return (
    <nav
      aria-label={t('office.linearTree.kind')}
      className="inline-flex items-center gap-0.5 rounded-full border border-line bg-white p-1"
    >
      {links.map((link) => (
        <Link
          key={link.kind}
          href={link.href}
          aria-current={link.kind === active ? 'page' : undefined}
          className={cn(
            'flex min-h-10 items-center rounded-full px-3.5 text-[15px] font-bold transition-colors',
            link.kind === active
              ? 'bg-primary-vivid text-white'
              : 'text-muted hover:text-primary',
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
