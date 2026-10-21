/** «https://host/ru/about#x» → «/ru/about#x», so links stay same-origin. */
export function toPath(url: string): string {
  return url.replace(/^https?:\/\/[^/]+/, '') || '/';
}

export function localized(locale: string, path = ''): string {
  return `/${locale}${path}`;
}

/** «2026-02-14» → «14.02.2026» (identical on the server and in the browser). */
export function formatDate(date: string): string {
  const [year, month, day] = date.split('-');

  return day && month && year ? `${day}.${month}.${year}` : date;
}
