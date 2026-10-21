import i18n from '@/i18n';
import { ApiError, toApiError } from '@/lib/api/errors';

/**
 * Browser-side calls to the Laravel API through the same-origin /api gateway.
 * Credentials travel in HttpOnly cookies the gateway reads; this code never
 * sees a token.
 */

export type Query = Record<
  string,
  string | number | boolean | null | undefined
>;

export type RequestOptions = {
  query?: Query;
  body?: unknown;
  signal?: AbortSignal;
  /** Upload progress (0–100); switches multipart uploads to XHR. */
  onProgress?: (percentage: number) => void;
  /** Leave 401 and maintenance responses to the caller. */
  handleSessionErrors?: boolean;
};

export function apiUrl(path: string, query?: Query): string {
  const url = `/api/${path.replace(/^\/+/, '')}`;
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== null && value !== undefined && value !== '') {
      params.set(key, String(value));
    }
  }

  const search = params.toString();

  return search === ''
    ? url
    : `${url}${url.includes('?') ? '&' : '?'}${search}`;
}

function encode(body: unknown): { payload: BodyInit | null; json: boolean } {
  if (body === undefined || body === null) {
    return { payload: null, json: false };
  }

  if (body instanceof FormData) {
    return { payload: body, json: false };
  }

  return { payload: JSON.stringify(body), json: true };
}

function parse(text: string): unknown {
  if (text === '') {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Sends people whose session ended to sign in, and away from a closed office. */
function handleSessionError(error: ApiError): void {
  if (typeof window === 'undefined') {
    return;
  }

  if (error.status === 401) {
    const next = `${window.location.pathname}${window.location.search}`;

    window.location.assign(`/login?next=${encodeURIComponent(next)}`);
  } else if (error.status === 503 && error.code === 'office_maintenance') {
    window.location.assign('/maintenance');
  }
}

function viaXhr(
  method: string,
  url: string,
  payload: BodyInit | null,
  options: RequestOptions,
): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open(method, url);
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.setRequestHeader('X-Locale', i18n.language);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        options.onProgress?.(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => resolve({ status: xhr.status, text: xhr.responseText });
    xhr.onerror = () =>
      reject(new ApiError(0, 'Network error.', {}, 'network'));
    xhr.onabort = () => reject(new DOMException('Aborted', 'AbortError'));
    options.signal?.addEventListener('abort', () => xhr.abort());
    xhr.send(payload as XMLHttpRequestBodyInit | null);
  });
}

export async function apiRequest<T = unknown>(
  method: string,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const url = apiUrl(path, options.query);
  const { payload, json } = encode(options.body);
  let status: number;
  let text: string;

  if (options.onProgress && payload instanceof FormData) {
    ({ status, text } = await viaXhr(method, url, payload, options));
  } else {
    let response: Response;

    try {
      response = await fetch(url, {
        method,
        body: payload,
        signal: options.signal,
        credentials: 'same-origin',
        cache: 'no-store',
        headers: {
          Accept: 'application/json',
          'X-Locale': i18n.language,
          ...(json ? { 'Content-Type': 'application/json' } : {}),
        },
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error;
      }

      throw new ApiError(0, i18n.t('ui.connectionError'), {}, 'network');
    }

    status = response.status;
    text = await response.text();
  }

  const body = parse(text);

  if (status >= 200 && status < 300) {
    return body as T;
  }

  const error = toApiError(status, body);

  if (options.handleSessionErrors !== false) {
    handleSessionError(error);
  }

  throw error;
}

export const api = {
  get: <T = unknown>(
    path: string,
    query?: Query,
    options: Omit<RequestOptions, 'query' | 'body'> = {},
  ) => apiRequest<T>('GET', path, { ...options, query }),
  post: <T = unknown>(
    path: string,
    body?: unknown,
    options: Omit<RequestOptions, 'body'> = {},
  ) => apiRequest<T>('POST', path, { ...options, body }),
  put: <T = unknown>(
    path: string,
    body?: unknown,
    options: Omit<RequestOptions, 'body'> = {},
  ) => apiRequest<T>('PUT', path, { ...options, body }),
  patch: <T = unknown>(
    path: string,
    body?: unknown,
    options: Omit<RequestOptions, 'body'> = {},
  ) => apiRequest<T>('PATCH', path, { ...options, body }),
  delete: <T = unknown>(
    path: string,
    body?: unknown,
    options: Omit<RequestOptions, 'body'> = {},
  ) => apiRequest<T>('DELETE', path, { ...options, body }),
};

/** SWR fetcher for GET paths under /api. */
export const swrFetcher = <T>(path: string): Promise<T> => api.get<T>(path);
