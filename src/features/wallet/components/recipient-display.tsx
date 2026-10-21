import { UserRound } from 'lucide-react';

export function RecipientAvatar({
  tone = 'lavender',
}: {
  tone?: 'lavender' | 'white';
}) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-11 shrink-0 items-center justify-center rounded-full text-primary ${tone === 'white' ? 'bg-white' : 'bg-lavender'}`}
    >
      <UserRound size={21} strokeWidth={1.75} />
    </span>
  );
}

export function MarketBadge({ market }: { market: string }) {
  return (
    <span className="rounded-full border border-line-strong bg-white px-2 py-0.5 text-xs font-bold text-primary-deep">
      {market}
    </span>
  );
}

export function formatPhone(phone: string): string {
  return phone.startsWith('+') ? phone : `+${phone}`;
}
