/**
 * Resumable upload of a video file straight to Bunny Stream over TUS 1.0.
 * Laravel pre-signs the request (the API key never reaches the browser);
 * the upload URL is remembered so a reload can continue where it stopped.
 */

export type UploadCredentials = {
  endpoint: string;
  authorization_signature: string;
  authorization_expire: number;
  library_id: string;
  video_id: string;
};

const CHUNK_SIZE = 8 * 1024 * 1024;
const RETRY_DELAYS = [0, 3000, 5000, 10000, 20000, 60000];

function encodeMetadata(values: Record<string, string>): string {
  return Object.entries(values)
    .map(
      ([key, value]) =>
        `${key} ${btoa(String.fromCharCode(...new TextEncoder().encode(value)))}`,
    )
    .join(',');
}

function storageKey(credentials: UploadCredentials, file: File): string {
  return `miti-tus:${credentials.video_id}:${file.size}:${file.lastModified}`;
}

function readStoredUrl(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storeUrl(key: string, value: string | null): void {
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Private mode: the upload simply cannot be resumed after a reload.
  }
}

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export async function uploadToBunny(
  file: File,
  credentials: UploadCredentials,
  title: string,
  onProgress: (percentage: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  const auth = {
    AuthorizationSignature: credentials.authorization_signature,
    AuthorizationExpire: String(credentials.authorization_expire),
    VideoId: credentials.video_id,
    LibraryId: credentials.library_id,
    'Tus-Resumable': '1.0.0',
  };
  const key = storageKey(credentials, file);

  const create = async (): Promise<string> => {
    const response = await fetch(credentials.endpoint, {
      method: 'POST',
      signal,
      headers: {
        ...auth,
        'Upload-Length': String(file.size),
        'Upload-Metadata': encodeMetadata({
          filetype: file.type || 'application/octet-stream',
          title,
        }),
      },
    });
    const location = response.headers.get('Location');

    if (!response.ok || location === null) {
      throw new Error(`Bunny refused the upload (${response.status}).`);
    }

    const url = new URL(location, credentials.endpoint).toString();
    storeUrl(key, url);

    return url;
  };

  const offsetOf = async (url: string): Promise<number | null> => {
    const response = await fetch(url, { method: 'HEAD', signal, headers: auth });
    const offset = Number(response.headers.get('Upload-Offset'));

    return response.ok && Number.isFinite(offset) ? offset : null;
  };

  const stored = readStoredUrl(key);
  const resumed = stored === null ? null : await offsetOf(stored).catch(() => null);
  const url: string = stored !== null && resumed !== null ? stored : await create();
  let offset: number = stored !== null && resumed !== null ? resumed : 0;

  let attempt = 0;

  while (offset < file.size) {
    onProgress(Math.floor((offset / file.size) * 100));

    try {
      const chunk = file.slice(offset, offset + CHUNK_SIZE);
      const response: Response = await fetch(url, {
        method: 'PATCH',
        signal,
        headers: {
          ...auth,
          'Content-Type': 'application/offset+octet-stream',
          'Upload-Offset': String(offset),
        },
        body: chunk,
      });

      if (!response.ok) {
        throw new Error(`Upload chunk failed (${response.status}).`);
      }

      const next: number = Number(response.headers.get('Upload-Offset'));
      offset = Number.isFinite(next) && next > offset ? next : offset + chunk.size;
      attempt = 0;
    } catch (error) {
      if (signal?.aborted || attempt >= RETRY_DELAYS.length - 1) {
        throw error;
      }

      attempt += 1;
      await wait(RETRY_DELAYS[attempt]);
      offset = (await offsetOf(url).catch(() => null)) ?? offset;
    }
  }

  storeUrl(key, null);
  onProgress(100);
}
