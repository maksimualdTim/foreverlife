import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { LoaderCircle, Search, UserRound, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/components/ui/cn';

import { searchSponsors, type SponsorSearchItem } from '../api/sponsors';

import {
  describedBy,
  FieldError,
  FieldHint,
  FieldLabel,
  fieldControlClass,
} from './form-field';

type Props = {
  /** Lets react-hook-form focus the search input on a validation error. */
  inputRef?: (element: HTMLInputElement | null) => void;
  initialSponsor?: SponsorSearchItem | null;
  value?: number;
  onChange: (value: number | undefined) => void;
  onBlur?: () => void;
  error?: string;
  isRequired?: boolean;
};

const MIN_SEARCH_LENGTH = 2;

/** Sponsor search as an ARIA combobox (arrow keys, Enter, Escape). */
export default function SponsorField({
  inputRef: registerInput,
  value,
  initialSponsor = null,
  onChange,
  onBlur,
  error,
  isRequired = false,
}: Props) {
  const { t } = useTranslation();
  const id = useId();
  const inputId = `${id}-input`;
  const listId = `${id}-list`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  /*
   * RHF only stores the sponsor id; the card still needs the name and
   * public ID after the search results are gone.
   */
  const [selectedSponsor, setSelectedSponsor] =
    useState<SponsorSearchItem | null>(initialSponsor);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [query]);

  const shouldSearch = debouncedQuery.length >= MIN_SEARCH_LENGTH;

  const {
    data: sponsors = [],
    error: searchError,
    isLoading,
  } = useSWR(
    shouldSearch ? ['sponsors', debouncedQuery] : null,
    ([, search]) => searchSponsors(search),
    { keepPreviousData: false, revalidateOnFocus: false },
  );

  const select = (sponsor: SponsorSearchItem) => {
    setSelectedSponsor(sponsor);
    onChange(sponsor.id);
    setQuery('');
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const clear = () => {
    setSelectedSponsor(null);
    onChange(undefined);
    setQuery('');
    setIsOpen(false);
    setActiveIndex(-1);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const changeQuery = (nextQuery: string) => {
    setQuery(nextQuery);
    setActiveIndex(-1);
    setIsOpen(nextQuery.trim().length >= MIN_SEARCH_LENGTH);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);

      return;
    }

    if (!isOpen || sponsors.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % sponsors.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? sponsors.length - 1 : index - 1));
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      select(sponsors[activeIndex]);
    }
  };

  /* RHF may reset sponsorId from outside this field. */
  const hasSelection =
    value !== undefined &&
    selectedSponsor !== null &&
    selectedSponsor.id === value;

  const showResults = isOpen && !hasSelection;
  const optionId = (index: number) => `${id}-option-${index}`;

  return (
    <div>
      <FieldLabel htmlFor={inputId} required={isRequired}>
        {t('auth.register.sponsor')}
      </FieldLabel>

      {hasSelection ? (
        <div
          role="group"
          aria-label={t('auth.register.sponsorSelected')}
          className="flex min-h-13 items-center gap-3 rounded-control border border-line-strong bg-lavender py-2 pr-1.5 pl-3"
        >
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-[0.75rem] bg-white text-primary"
          >
            <UserRound size={20} strokeWidth={1.75} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-bold text-ink">
              {selectedSponsor.firstName} {selectedSponsor.lastName}
            </span>
            <span className="block text-sm text-ink/70">
              ID {selectedSponsor.publicId} · {selectedSponsor.market}
            </span>
          </span>
          <button
            type="button"
            onClick={clear}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-[0.625rem] text-muted transition-colors hover:bg-white hover:text-primary"
          >
            <X aria-hidden="true" size={20} strokeWidth={1.75} />
            <span className="sr-only">{t('auth.register.sponsorClear')}</span>
          </button>
        </div>
      ) : (
        <div className="relative">
          <Search
            aria-hidden="true"
            size={20}
            strokeWidth={1.75}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
          />

          <input
            ref={(element) => {
              inputRef.current = element;
              registerInput?.(element);
            }}
            id={inputId}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showResults}
            aria-controls={listId}
            aria-activedescendant={
              showResults && activeIndex >= 0
                ? optionId(activeIndex)
                : undefined
            }
            aria-required={isRequired || undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(hintId, error && errorId)}
            value={query}
            onChange={(event) => changeQuery(event.target.value)}
            onFocus={() => {
              if (query.trim().length >= MIN_SEARCH_LENGTH) {
                setIsOpen(true);
              }
            }}
            onBlur={() => {
              setIsOpen(false);
              onBlur?.();
            }}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            placeholder={t('auth.register.sponsorPlaceholder')}
            className={cn(fieldControlClass, 'pr-11 pl-12')}
          />

          {isLoading && (
            <LoaderCircle
              aria-hidden="true"
              size={20}
              className="absolute top-1/2 right-4 -translate-y-1/2 animate-spin text-muted"
            />
          )}

          <ul
            id={listId}
            role="listbox"
            aria-label={t('auth.register.sponsorResults')}
            hidden={!showResults}
            className="absolute inset-x-0 top-[calc(100%+6px)] z-50 max-h-72 overflow-y-auto rounded-card border border-line bg-white p-1.5 shadow-float"
          >
            {showResults && (
              <SponsorResults
                sponsors={sponsors}
                isLoading={isLoading || !shouldSearch}
                hasError={Boolean(searchError)}
                activeIndex={activeIndex}
                optionId={optionId}
                onSelect={select}
              />
            )}
          </ul>
        </div>
      )}

      {!hasSelection && (
        <FieldHint id={hintId}>{t('auth.register.sponsorHint')}</FieldHint>
      )}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

function SponsorResults({
  sponsors,
  isLoading,
  hasError,
  activeIndex,
  optionId,
  onSelect,
}: {
  sponsors: SponsorSearchItem[];
  isLoading: boolean;
  hasError: boolean;
  activeIndex: number;
  optionId: (index: number) => string;
  onSelect: (sponsor: SponsorSearchItem) => void;
}) {
  const { t } = useTranslation();

  const message = isLoading
    ? t('auth.register.sponsorSearching')
    : hasError
      ? t('auth.register.sponsorSearchError')
      : sponsors.length === 0
        ? t('auth.register.sponsorNotFound')
        : null;

  if (message !== null) {
    return (
      <li
        role="option"
        aria-disabled="true"
        aria-selected="false"
        className={cn(
          'px-4 py-5 text-center text-[15px]',
          hasError && !isLoading ? 'text-red-700' : 'text-muted',
        )}
      >
        {message}
      </li>
    );
  }

  return sponsors.map((sponsor, index) => (
    <li
      key={sponsor.id}
      id={optionId(index)}
      role="option"
      aria-selected={index === activeIndex}
      onMouseDown={(event) => {
        /* Keep focus in the input so onBlur does not close the list first. */
        event.preventDefault();
      }}
      onClick={() => onSelect(sponsor)}
      className={cn(
        'flex cursor-pointer flex-col gap-1 rounded-control px-3 py-2.5 transition-colors hover:bg-lavender-soft',
        index === activeIndex && 'bg-lavender',
      )}
    >
      <span className="flex items-center gap-2">
        <span className="min-w-0 truncate text-[15px] font-bold text-ink">
          {sponsor.firstName} {sponsor.lastName}
        </span>
        <Badge size="sm">{sponsor.market}</Badge>
      </span>
      <span className="flex flex-wrap gap-x-3 text-sm text-ink/70">
        <span>
          {t('auth.register.phone')}: {sponsor.phone}
        </span>
        <span>ID {sponsor.publicId}</span>
      </span>
    </li>
  ));
}
