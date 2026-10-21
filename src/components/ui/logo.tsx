import { cn } from './cn';

/** Forever Life lockup (gold mark + wordmark), 267×74 viewBox. */
export function Logo({
  className,
  tone = 'dark',
}: {
  className?: string;
  /** `light` = white wordmark for dark backgrounds. */
  tone?: 'dark' | 'light';
}) {
  return (
    <img
      src={tone === 'light' ? '/logo/auth-logo.svg' : '/logo/logo.svg'}
      alt="Forever Life"
      width={267}
      height={74}
      decoding="async"
      className={cn('h-10 w-auto sm:h-11', className)}
    />
  );
}
