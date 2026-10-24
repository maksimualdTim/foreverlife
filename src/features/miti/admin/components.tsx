'use client';

import { type ReactNode, useState, useTransition } from 'react';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Link2, Link2Off, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SearchField } from '@/components/ui/search-field';
import { Segmented } from '@/components/ui/segmented';
import { Pager } from '@/features/admin/components/pager';
import { adminInputClass } from '@/features/shop/components/admin-fields';

import { RANKS, type MitiLanguage, type Paginated, type TranslationVersion } from '../types';

export const LANGUAGES: MitiLanguage[] = ['ru', 'uz', 'kk'];

/** Replaces some query parameters of the current admin page (filters, page). */
export function useQueryNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const navigate = (changes: Record<string, string | number | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === '') {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }
    if (!('page' in changes)) {
      next.delete('page');
    }
    const query = next.toString();

    startTransition(() =>
      router.replace(query === '' ? pathname : `${pathname}?${query}`, {
        scroll: false,
      }),
    );
  };

  return { navigate, pending, params, refresh: () => router.refresh() };
}

export function LanguageFilter({
  value,
  onChange,
}: {
  value: MitiLanguage | null;
  onChange: (value: MitiLanguage | null) => void;
}) {
  const { t } = useTranslation();

  return (
    <Segmented
      label={t('miti.admin.language')}
      size="sm"
      value={value ?? 'all'}
      onChange={(next) => onChange(next === 'all' ? null : (next as MitiLanguage))}
      options={[
        { value: 'all', label: t('miti.admin.all') },
        ...LANGUAGES.map((language) => ({
          value: language,
          label: language.toUpperCase(),
          title: t(`miti.languages.${language}`),
        })),
      ]}
    />
  );
}

export function LanguageBadge({ language }: { language: MitiLanguage }) {
  return (
    <Badge tone="lavender" size="sm">
      {language.toUpperCase()}
    </Badge>
  );
}

export function PublishBadge({ published }: { published: boolean }) {
  const { t } = useTranslation();

  return (
    <Badge tone={published ? 'success' : 'muted'} size="sm">
      {published ? t('miti.admin.published') : t('miti.admin.draft')}
    </Badge>
  );
}

export function RankSelect({
  value,
  onChange,
  label,
  allowEmpty,
  minimum = -1,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  label: string;
  allowEmpty?: string;
  minimum?: number;
}) {
  const { t } = useTranslation();

  return (
    <label className="block text-[15px] font-bold text-ink">
      {label}
      <select
        value={value === null ? '' : String(value)}
        onChange={(event) =>
          onChange(event.target.value === '' ? null : Number(event.target.value))
        }
        className={adminInputClass}
      >
        {allowEmpty !== undefined && <option value="">{allowEmpty}</option>}
        {RANKS.filter((rank) => rank.value >= minimum).map((rank) => (
          <option key={rank.value} value={rank.value}>
            {rank.value === -1
              ? t('miti.admin.rankAny')
              : t(`office.status.ranks.${rank.code}`)}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex min-h-11 items-center gap-3 text-[15px] font-bold text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-5 accent-primary"
      />
      {children}
    </label>
  );
}

export function PagerFor<T>({ page }: { page: Paginated<T> }) {
  return <Pager links={page.links} className="mt-6" />;
}

/** Delete with a confirmation step; the API answers 422 when something blocks it. */
export function DeleteAction({
  url,
  onDeleted,
  label,
  confirm,
}: {
  url: string;
  onDeleted: () => void;
  label: string;
  confirm: string;
}) {
  const { t } = useTranslation();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!asking) {
    return (
      <Button variant="danger" size="sm" onClick={() => setAsking(true)}>
        <Trash2 aria-hidden="true" size={16} />
        {label}
      </Button>
    );
  }

  return (
    <div className="rounded-card border border-red-200 bg-red-50 p-3">
      <p className="text-[15px] text-ink">{confirm}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button
          variant="danger"
          size="sm"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            setError(null);
            api
              .delete(url)
              .then(onDeleted)
              .catch((reason: unknown) => {
                setError(firstError(reason));
                setBusy(false);
              });
          }}
        >
          {label}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setAsking(false)}>
          {t('shop.cancel')}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function firstError(reason: unknown): string {
  if (isApiError(reason)) {
    return Object.values(reason.errors)[0] ?? reason.message;
  }

  return String(reason);
}

/**
 * Language versions of a category or video: who is linked, and a select to
 * link a version in another language or to unlink this one.
 */
export function TranslationsEditor({
  baseUrl,
  versions,
  candidates,
  currentId,
  onChanged,
}: {
  baseUrl: string;
  versions: TranslationVersion[];
  candidates: TranslationVersion[];
  currentId: number;
  onChanged: () => void;
}) {
  const { t } = useTranslation();
  const [target, setTarget] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const taken = new Set(versions.map((version) => version.language));
  const options = candidates.filter(
    (candidate) => candidate.id !== currentId && !taken.has(candidate.language),
  );

  const run = (request: Promise<unknown>) => {
    setBusy(true);
    setError(null);
    request
      .then(() => {
        setTarget('');
        onChanged();
      })
      .catch((reason: unknown) => setError(firstError(reason)))
      .finally(() => setBusy(false));
  };

  return (
    <div>
      <h3 className="text-[15px] font-bold text-ink">{t('miti.admin.translations')}</h3>
      <p className="mt-1 text-sm text-muted">{t('miti.admin.translationsHelp')}</p>
      <ul className="mt-3 space-y-1.5">
        {versions.map((version) => (
          <li key={version.id} className="flex items-center gap-2 text-[15px]">
            <LanguageBadge language={version.language} />
            <span className={version.id === currentId ? 'font-bold text-ink' : 'text-ink'}>
              {version.title}
            </span>
          </li>
        ))}
      </ul>
      {options.length > 0 && (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="min-w-0 flex-1 text-sm font-bold text-ink">
            {t('miti.admin.linkVersion')}
            <select
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              className={adminInputClass}
            >
              <option value="">—</option>
              {options.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.language.toUpperCase()} · {option.title}
                </option>
              ))}
            </select>
          </label>
          <Button
            size="sm"
            variant="secondary"
            disabled={busy || target === ''}
            onClick={() => run(api.post(`${baseUrl}/translations`, { target_id: Number(target) }))}
          >
            <Link2 aria-hidden="true" size={16} />
            {t('miti.admin.link')}
          </Button>
        </div>
      )}
      {versions.length > 1 && (
        <Button
          className="mt-3"
          size="sm"
          variant="ghost"
          disabled={busy}
          onClick={() => run(api.delete(`${baseUrl}/translations`))}
        >
          <Link2Off aria-hidden="true" size={16} />
          {t('miti.admin.unlink')}
        </Button>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

/** One line of a list: thumbnail, title + meta, badges and the edit button. */
export function ListRow({
  image,
  title,
  meta,
  badges,
  active,
  onEdit,
  editLabel,
}: {
  image?: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  badges?: ReactNode;
  active?: boolean;
  onEdit?: () => void;
  editLabel?: string;
}) {
  return (
    <li
      className={
        'flex flex-wrap items-center gap-3 p-4 sm:flex-nowrap sm:px-5' +
        (active ? ' bg-lavender-soft' : '')
      }
    >
      {image}
      <div className="min-w-0 flex-1">
        <p className="text-[16px] font-bold text-ink">{title}</p>
        {meta && <p className="mt-0.5 text-sm text-muted">{meta}</p>}
      </div>
      {badges && <div className="flex flex-wrap items-center gap-1.5">{badges}</div>}
      {onEdit && (
        <Button variant="secondary" size="sm" onClick={onEdit}>
          {editLabel}
        </Button>
      )}
    </li>
  );
}

export function Thumb({ src }: { src: string | null }) {
  return (
    <span className="flex aspect-video w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-lavender-soft">
      {src ? <img src={src} alt="" className="size-full object-cover" /> : null}
    </span>
  );
}

/** Search box that applies its value on Enter. */
export function AdminSearch({
  label,
  value,
  onSearch,
}: {
  label: string;
  value: string | null;
  onSearch: (value: string) => void;
}) {
  return (
    <form
      role="search"
      className="min-w-[14rem] flex-1 sm:max-w-sm"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(String(new FormData(event.currentTarget).get('q') ?? '').trim());
      }}
    >
      <SearchField label={label} name="q" defaultValue={value ?? ''} />
    </form>
  );
}
