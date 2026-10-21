type Search = Record<string, string | string[] | undefined>;

/** The page's query parameters that the API call should see. */
export function forwardQuery(search: Search, keys: string[]): string {
  const params = new URLSearchParams();

  for (const key of keys) {
    const value = search[key];

    if (typeof value === 'string' && value !== '') {
      params.set(key, value);
    }
  }

  const query = params.toString();

  return query === '' ? '' : `?${query}`;
}
