/** Use the public origin: request.url can contain the reverse proxy's upstream host. */
export function publicUrl(path: string, request: { url: string }): URL {
  const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || request.url)
    .origin;

  return new URL(path, origin);
}
