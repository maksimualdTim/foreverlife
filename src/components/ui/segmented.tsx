import { cn } from './cn';

export type SegmentedOption<Value extends string> = {
  value: Value;
  label: string;
  /** Tooltip with the full name when the visible label is an abbreviation. */
  title?: string;
};

/** Pill toggle (RU · UZ · KZ, «Все / Женские / …»). */
export function Segmented<Value extends string>({
  options,
  value,
  onChange,
  label,
  disabled,
  size = 'md',
  className,
}: {
  options: Array<SegmentedOption<Value>>;
  value: Value;
  onChange: (value: Value) => void;
  label: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full border border-line bg-white p-1',
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            title={option.title}
            disabled={disabled}
            onClick={() => {
              if (!active) {
                onChange(option.value);
              }
            }}
            className={cn(
              'rounded-full font-bold transition-colors disabled:opacity-60',
              size === 'sm'
                ? 'min-h-8 min-w-10 px-2.5 text-[13px]'
                : 'min-h-10 min-w-12 px-3.5 text-[15px]',
              active
                ? 'bg-primary-vivid text-white'
                : 'text-muted hover:text-primary',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
