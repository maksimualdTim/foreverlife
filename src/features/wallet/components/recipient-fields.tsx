import { LoaderCircle, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';

import type { TransferRecipient } from '../types';
import { formatPhone, MarketBadge, RecipientAvatar } from './recipient-display';

type RecipientSearchProps = {
  query: string;

  setQuery: (value: string) => void;

  results: TransferRecipient[];

  searching: boolean;

  selectRecipient: (recipient: TransferRecipient) => void;
};

export function RecipientSearch({
  query,
  setQuery,
  results,
  searching,
  selectRecipient,
}: RecipientSearchProps) {
  const { t } = useTranslation();
  const hasQuery = query.trim().length >= 2;

  return (
    <div>
      <label
        htmlFor="recipient-search"
        className="text-[15px] font-bold text-ink"
      >
        {t('ui.recipient')}
      </label>

      <div className="relative mt-2">
        <Search
          aria-hidden="true"
          size={20}
          strokeWidth={1.75}
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
        />

        <input
          id="recipient-search"
          type="text"
          value={query}
          autoComplete="off"
          placeholder={t('ui.recipientPlaceholder')}
          aria-describedby="recipient-search-hint"
          onChange={(event) => setQuery(event.target.value)}
          className="h-14 w-full rounded-control border border-line bg-surface pr-12 pl-12 text-base text-ink transition-colors outline-none placeholder:text-subtle hover:border-line-strong focus:border-primary focus:ring-2 focus:ring-primary/15"
        />

        {searching && (
          <LoaderCircle
            aria-hidden="true"
            className="absolute top-1/2 right-4 size-5 -translate-y-1/2 animate-spin text-primary"
          />
        )}
      </div>

      <p
        id="recipient-search-hint"
        className="mt-2 text-sm leading-5 text-muted"
      >
        {t('ui.recipientSearchDescription')}
      </p>

      {results.length > 0 && (
        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
          {results.map((recipient) => (
            <li key={recipient.id}>
              <button
                type="button"
                onClick={() => selectRecipient(recipient)}
                className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-lavender-soft focus-visible:bg-lavender-soft"
              >
                <RecipientAvatar />

                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-bold text-ink">
                      {recipient.lastName} {recipient.firstName}
                    </span>

                    <MarketBadge market={recipient.market} />
                  </span>

                  <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                    <span>ID {recipient.publicId}</span>

                    {recipient.phone && (
                      <span>{formatPhone(recipient.phone)}</span>
                    )}
                  </span>

                  {recipient.isOtherMarket && (
                    <span className="mt-1 block text-sm font-medium text-[#7a4f08]">
                      {t('ui.otherBranch')}
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {hasQuery && !searching && results.length === 0 && (
        <p className="mt-3 rounded-control bg-canvas px-4 py-5 text-center text-[15px] text-muted">
          {t('ui.noPartners')}
        </p>
      )}
    </div>
  );
}

export function SelectedRecipient({
  recipient,
  onChange,
}: {
  recipient: TransferRecipient;

  onChange: () => void;
}) {
  const { t } = useTranslation();

  return (
    <div>
      <p className="mb-2 text-[15px] font-bold text-ink">{t('ui.recipient')}</p>

      <div className="rounded-card border border-line-strong bg-lavender p-4">
        <div className="flex items-center gap-3">
          <RecipientAvatar tone="white" />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-bold break-words text-ink">
                {recipient.lastName} {recipient.firstName}
              </p>

              <MarketBadge market={recipient.market} />
            </div>

            <p className="mt-0.5 text-sm text-ink/70">
              ID {recipient.publicId}
              {recipient.phone ? <> · {formatPhone(recipient.phone)}</> : null}
            </p>
          </div>

          <Button
            size="sm"
            variant="white"
            onClick={onChange}
            className="shrink-0"
          >
            {t('ui.change')}
          </Button>
        </div>

        {recipient.isOtherMarket && (
          <p className="mt-3 rounded-control bg-gold-soft px-3 py-2 text-sm leading-5 text-[#7a4f08]">
            {t('ui.crossMarketAllowed')}
          </p>
        )}
      </div>
    </div>
  );
}
