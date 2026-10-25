import { useEffect, useId, useRef, useState } from 'react';

import { Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';
import {
  FieldLabel,
  fieldControlClass,
} from '@/features/auth/components/form-field';

type Props = {
  initialValue: string;
  onSearch: (value: string | null) => void;
  placeholder?: string;
  className?: string;
};

const SEARCH_DELAY = 400;

/** Debounced search by name, public ID or phone. */
export default function UsersSearch({
  initialValue,
  onSearch,
  placeholder,
  className,
}: Props) {
  const { t } = useTranslation();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const onSearchRef = useRef(onSearch);
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  const scheduleSearch = (nextValue: string) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    const normalized = nextValue.trim();

    timerRef.current = window.setTimeout(() => {
      onSearchRef.current(normalized || null);
      timerRef.current = null;
    }, SEARCH_DELAY);
  };

  const clear = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setValue('');
    onSearchRef.current(null);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <div className={className}>
      <FieldLabel htmlFor={inputId}>{t('admin.users.search')}</FieldLabel>
      <div className="relative">
        <Search
          aria-hidden="true"
          size={20}
          strokeWidth={1.75}
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
        />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            scheduleSearch(event.target.value);
          }}
          placeholder={placeholder ?? t('admin.users.searchPlaceholder')}
          autoComplete="off"
          className={cn(
            fieldControlClass,
            'pr-12 pl-12 [&::-webkit-search-cancel-button]:hidden',
          )}
        />
        {value.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="absolute top-1/2 right-1 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-[0.625rem] text-muted transition-colors hover:bg-lavender-soft hover:text-primary"
          >
            <X aria-hidden="true" size={18} strokeWidth={1.75} />
            <span className="sr-only">{t('admin.users.clearSearch')}</span>
          </button>
        )}
      </div>
    </div>
  );
}
