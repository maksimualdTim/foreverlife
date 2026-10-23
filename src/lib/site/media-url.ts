/**
 * Media files (/website/media, uploads under /storage) are served by the
 * Laravel API. NEXT_PUBLIC_MEDIA_URL is its public origin; without it the
 * paths stay relative and the /website/media and /storage rewrites proxy them.
 */
const mediaOrigin = (process.env.NEXT_PUBLIC_MEDIA_URL ?? '').replace(
  /\/+$/,
  '',
);

const MEDIA_PATH = /(^|,\s*)(\/(?:website\/media|storage)\/)/g;

/** Prefixes every media path of a URL or srcset value with the API origin. */
export function mediaUrl(value: string): string {
  return mediaOrigin === ''
    ? value
    : value.replace(MEDIA_PATH, `$1${mediaOrigin}$2`);
}

/** mediaUrl() applied to every string of a JSON value. */
export function withMediaUrls<T>(value: T): T {
  if (typeof value === 'string') {
    return mediaUrl(value) as T;
  }
  if (Array.isArray(value)) {
    return value.map(withMediaUrls) as T;
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, withMediaUrls(item)]),
    ) as T;
  }

  return value;
}
