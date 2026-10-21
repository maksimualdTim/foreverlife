import NextLink from 'next/link';
import type { ComponentProps } from 'react';

/**
 * Client-side navigation link. Pages render per visitor on the server, so
 * links fetch on click (like the former Inertia links) instead of
 * prefetching every page in view; pass `prefetch` to opt in.
 */
export default function Link({
  prefetch = false,
  ...props
}: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={prefetch} {...props} />;
}
