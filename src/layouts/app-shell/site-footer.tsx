'use client';

import { useTranslation } from 'react-i18next';

import { BrandLoop } from '@/components/ui/brand-loop';
import { cn } from '@/components/ui/cn';
import { Logo } from '@/components/ui/logo';
import { adminHome } from '@/lib/auth/home-path';
import { useSession } from '@/lib/session/context';

import { siteLinks } from './navigation';
import { ShellLink } from './shell-link';

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: Array<{ href: string; label: string }>;
}) {
  return (
    <nav aria-label={title}>
      <h2 className="text-[15px] font-bold text-white">{title}</h2>
      <ul className="mt-4 space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <ShellLink
              href={link.href}
              className="text-[15px] text-white/70 transition-colors hover:text-white"
            >
              {link.label}
            </ShellLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Dark footer for public and shop pages. `flush` removes the top gap when a
 * page already ends with a dark band.
 */
export function SiteFooter({ flush = false }: { flush?: boolean }) {
  const { t } = useTranslation();
  const { user, locale } = useSession();
  const panel = adminHome(user?.role);
  const path = (slug: string) => `/${locale}/${slug}`;

  return (
    <footer
      className={cn(
        'relative isolate overflow-hidden bg-night text-white',
        !flush && 'mt-20',
      )}
    >
      <BrandLoop className="absolute -right-24 -bottom-20 -z-10 w-[36rem] opacity-25" />

      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 pt-14 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8 lg:pt-16 lg:pb-12">
        <div className="max-w-xs">
          <Logo tone="light" className="h-11" />
          <p className="mt-5 text-lg font-medium text-white/80">
            {t('brand.slogan')}
          </p>
        </div>

        <FooterColumn
          title={t('shell.sections.site')}
          links={siteLinks(locale).map((link) => ({
            href: link.href,
            label: t(`shell.${link.labelKey}`),
          }))}
        />

        <FooterColumn
          title={t('shell.footer.products')}
          links={[
            { href: path('catalog'), label: t('shell.site.catalog') },
            { href: path('parfume'), label: t('shell.footer.parfume') },
            { href: path('self-care'), label: t('shell.footer.selfCare') },
            { href: path('blog'), label: t('shell.footer.blog') },
          ]}
        />

        <FooterColumn
          title={t('shell.footer.cabinet')}
          links={
            panel !== null
              ? [
                  { href: panel, label: t('admin.shell.title') },
                  {
                    href: '/office/settings',
                    label: t('admin.shell.nav.settings'),
                  },
                ]
              : user
                ? [
                    { href: '/office', label: t('shell.tabs.payouts') },
                    { href: '/office/balance', label: t('shell.tabs.balance') },
                    { href: '/office/orders', label: t('shell.office.orders') },
                  ]
                : [
                    { href: '/login', label: t('shell.signIn') },
                    { href: '/register', label: t('shell.footer.register') },
                  ]
          }
        />

        <p className="border-t border-white/10 pt-6 text-sm text-white/60 lg:col-span-4">
          © {t('shell.footer.company')}. {t('shell.footer.rights')}
        </p>
      </div>
    </footer>
  );
}
