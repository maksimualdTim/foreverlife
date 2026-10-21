/**
 * A return path after sign-in, accepted only when it stays on this website:
 * a relative path, never a protocol-relative or absolute URL.
 */
export function safeReturnPath(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 2048) {
    return null;
  }

  if (
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.startsWith('/\\')
  ) {
    return null;
  }

  try {
    const url = new URL(value, 'http://localhost');

    if (url.origin !== 'http://localhost') {
      return null;
    }

    if (/^\/(login|register|forgot-password|api)(\/|$)/.test(url.pathname)) {
      return null;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}
