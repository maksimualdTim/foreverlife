import Link from '@/components/link';
import { buttonClass } from '@/components/ui/button';
import { getSession } from '@/lib/api/server';
import { serverT } from '@/lib/i18n/server';

/** Laravel refused the signed-in user (403): the screen is not theirs. */
export default async function Forbidden() {
  const { locale } = await getSession();
  const t = serverT(locale);

  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <title>{`403 — ${t('common.forbidden.title')}`}</title>
      <p className="text-sm text-muted">403</p>
      <h1 className="text-2xl font-semibold text-ink">
        {t('common.forbidden.title')}
      </h1>
      <p className="max-w-md text-muted">{t('common.forbidden.description')}</p>
      <Link href="/office" className={buttonClass()}>
        {t('common.forbidden.office')}
      </Link>
    </main>
  );
}
