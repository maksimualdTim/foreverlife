'use client';

import { useTransition } from 'react';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/**
 * Report filters live in the URL: the server page forwards them to the API.
 * Changing a filter resets the page; `null` or '' removes the parameter.
 */
export function useReportQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, startTransition] = useTransition();

  const visit = (params: URLSearchParams) => {
    const query = params.toString();

    startTransition(() =>
      router.replace(query === '' ? pathname : `${pathname}?${query}`, {
        scroll: false,
      }),
    );
  };

  const set = (changes: Record<string, string | number | null>) => {
    const params = new URLSearchParams(searchParams.toString());

    params.delete('page');

    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === '') {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    }

    visit(params);
  };

  const page = (next: number) => {
    const params = new URLSearchParams(searchParams.toString());

    if (next > 1) {
      params.set('page', String(next));
    } else {
      params.delete('page');
    }

    visit(params);
  };

  /** Clears every filter except the ones listed. */
  const reset = (keep: string[] = []) => {
    const params = new URLSearchParams();

    for (const key of keep) {
      const value = searchParams.get(key);

      if (value !== null) {
        params.set(key, value);
      }
    }

    visit(params);
  };

  return {
    get: (key: string) => searchParams.get(key) ?? '',
    set,
    page,
    reset,
    loading,
  };
}
