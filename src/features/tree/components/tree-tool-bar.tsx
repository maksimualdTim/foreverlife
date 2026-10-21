import { useEffect, useRef, useState } from 'react';

import {
  ListTree,
  Network,
  RotateCcw,
  Search,
  UserRound,
  X,
} from 'lucide-react';

import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

import type { TreeSearchResult, TreeViewMode } from '../types';

type TreeToolbarProps = {
  searchResults: TreeSearchResult[];
  isSearching: boolean;
  isViewingOwnTree: boolean;
  viewMode: TreeViewMode;
  onViewModeChange: (mode: TreeViewMode) => void;

  onSearch: (query: string) => void | Promise<void>;

  onSelectPartner: (partner: TreeSearchResult) => void | Promise<void>;

  onReset: () => void | Promise<void>;
};

const SEARCH_DEBOUNCE_MS = 350;
const MIN_SEARCH_LENGTH = 2;

export function TreeToolbar({
  searchResults,
  isSearching,
  isViewingOwnTree,
  viewMode,
  onViewModeChange,
  onSearch,
  onSelectPartner,
  onReset,
}: TreeToolbarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  const [query, setQuery] = useState('');
  const [isResultsOpen, setIsResultsOpen] = useState(false);

  const trimmedQuery = query.trim();

  const canSearch = trimmedQuery.length >= MIN_SEARCH_LENGTH;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (!canSearch) {
        void onSearch('');

        return;
      }

      void onSearch(trimmedQuery);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [canSearch, onSearch, trimmedQuery]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const container = containerRef.current;

      if (!container) {
        return;
      }

      if (!container.contains(event.target as Node)) {
        setIsResultsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  const handleSelect = async (partner: TreeSearchResult) => {
    setQuery(`${partner.firstName} ${partner.lastName}`.trim());

    setIsResultsOpen(false);

    await onSelectPartner(partner);
  };

  const handleClear = () => {
    setQuery('');
    setIsResultsOpen(false);

    void onSearch('');
  };

  const handleReset = async () => {
    setQuery('');
    setIsResultsOpen(false);

    await onReset();
  };

  const shouldShowResults = isResultsOpen && canSearch;

  const viewModes: Array<{
    mode: TreeViewMode;
    label: string;
    icon: typeof Network;
  }> = [
    { mode: 'tree', label: t('cabinet.tree.treeView'), icon: Network },
    { mode: 'list', label: t('cabinet.tree.listView'), icon: ListTree },
  ];

  return (
    <div className="relative z-30 flex shrink-0 flex-wrap items-center gap-2.5 border-b border-line bg-surface px-4 py-3 sm:gap-3 sm:px-5">
      <div
        ref={containerRef}
        className="relative order-last w-full min-w-0 sm:order-none sm:w-auto sm:max-w-[440px] sm:flex-1"
      >
        <div
          className={cn(
            'flex h-12 items-center gap-2 rounded-full border bg-canvas px-4 transition-colors duration-200',
            isResultsOpen
              ? 'border-primary bg-surface ring-2 ring-primary/15'
              : 'border-line hover:border-line-strong',
          )}
        >
          <Search
            aria-hidden="true"
            size={20}
            strokeWidth={1.75}
            className="shrink-0 text-muted"
          />

          <input
            type="search"
            value={query}
            placeholder={t('office.tree.search')}
            autoComplete="off"
            aria-label={t('ui.partnerSearch')}
            onChange={(event) => {
              setQuery(event.target.value);
              setIsResultsOpen(true);
            }}
            onFocus={() => {
              setIsResultsOpen(true);
            }}
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-subtle [&::-webkit-search-cancel-button]:hidden"
          />

          {isSearching && (
            <span
              role="status"
              aria-label={t('ui.search')}
              className="size-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-primary"
            />
          )}

          {!isSearching && query && (
            <button
              type="button"
              onClick={handleClear}
              className="-mr-2 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors duration-150 hover:bg-lavender-soft hover:text-primary"
            >
              <X aria-hidden="true" size={16} strokeWidth={1.75} />
              <span className="sr-only">{t('ui.clearSearch')}</span>
            </button>
          )}
        </div>

        {shouldShowResults && (
          <SearchResults
            query={trimmedQuery}
            results={searchResults}
            isSearching={isSearching}
            onSelect={handleSelect}
          />
        )}
      </div>

      <button
        type="button"
        onClick={() => {
          void handleReset();
        }}
        disabled={isViewingOwnTree}
        className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-control border border-line bg-surface px-3.5 text-[15px] font-bold text-ink transition-colors duration-200 hover:border-line-strong hover:text-primary disabled:opacity-50"
      >
        <RotateCcw aria-hidden="true" size={18} strokeWidth={1.75} />
        <span className="max-sm:sr-only">{t('office.tree.myTree')}</span>
      </button>

      <div
        role="group"
        aria-label={t('cabinet.tree.viewMode')}
        className="ml-auto inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-1"
      >
        {viewModes.map(({ mode, label, icon: Icon }) => (
          <button
            key={mode}
            type="button"
            onClick={() => onViewModeChange(mode)}
            aria-pressed={viewMode === mode}
            className={cn(
              'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full px-3.5 text-[15px] font-bold transition-colors',
              viewMode === mode
                ? 'bg-primary-vivid text-white'
                : 'text-muted hover:text-primary',
            )}
          >
            <Icon aria-hidden="true" size={17} strokeWidth={1.75} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

type SearchResultsProps = {
  query: string;
  results: TreeSearchResult[];
  isSearching: boolean;

  onSelect: (partner: TreeSearchResult) => void | Promise<void>;
};

function SearchResults({
  query,
  results,
  isSearching,
  onSelect,
}: SearchResultsProps) {
  const { t } = useTranslation();
  return (
    <div className="absolute top-[calc(100%+8px)] right-0 left-0 overflow-hidden rounded-card border border-line bg-surface shadow-float">
      {isSearching ? (
        <div
          role="status"
          className="px-4 py-5 text-center text-[15px] text-muted"
        >
          {t('ui.searchingPartners')}
        </div>
      ) : results.length > 0 ? (
        <div className="max-h-[320px] overflow-y-auto p-1.5">
          {results.map((partner) => (
            <SearchResultItem
              key={partner.publicId}
              partner={partner}
              onSelect={onSelect}
            />
          ))}
        </div>
      ) : (
        <div className="px-4 py-5 text-center">
          <p className="text-[15px] font-bold text-ink">{t('ui.noPartners')}</p>

          <p className="mt-1 text-sm text-muted">
            {t('office.tree.searchEmpty', { query })}
          </p>
        </div>
      )}
    </div>
  );
}

type SearchResultItemProps = {
  partner: TreeSearchResult;

  onSelect: (partner: TreeSearchResult) => void | Promise<void>;
};

function SearchResultItem({ partner, onSelect }: SearchResultItemProps) {
  const fullName = `${partner.firstName} ${partner.lastName}`.trim();

  const initials =
    `${partner.firstName.charAt(0)}${partner.lastName.charAt(0)}`.toUpperCase();

  return (
    <button
      type="button"
      onClick={() => {
        void onSelect(partner);
      }}
      className="flex min-h-14 w-full items-center gap-3 rounded-control px-3 py-2.5 text-left transition-colors duration-150 hover:bg-lavender-soft focus-visible:bg-lavender-soft"
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-lavender text-sm font-bold text-primary"
      >
        {initials || <UserRound size={17} strokeWidth={1.8} />}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-bold text-ink">
          {fullName}
        </span>

        <span className="mt-0.5 block text-sm text-muted">
          ID: {partner.publicId}
        </span>
      </span>
    </button>
  );
}
