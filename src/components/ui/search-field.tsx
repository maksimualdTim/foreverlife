import type { InputHTMLAttributes } from 'react';

import { Search } from 'lucide-react';

import { cn } from './cn';

export function SearchField({
  label,
  className,
  ...input
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: string }) {
  return (
    <label className={cn('relative block', className)}>
      <span className="sr-only">{label}</span>
      <Search
        aria-hidden="true"
        size={22}
        strokeWidth={1.75}
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        placeholder={label}
        className="h-13 w-full rounded-full border border-line bg-[#f6f7fc] pr-4 pl-12 text-[17px] text-ink outline-none placeholder:text-subtle focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15"
        {...input}
      />
    </label>
  );
}
