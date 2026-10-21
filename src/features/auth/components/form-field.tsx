import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';

import { ChevronDown, CircleAlert, CircleCheck } from 'lucide-react';

import { cn } from '@/components/ui/cn';

/**
 * Form primitives shared by the auth screens and the admin panel: native
 * controls with a visible label, a 52px touch target and errors announced via
 * aria-describedby + role="alert".
 */
export const fieldControlClass = cn(
  'h-13 w-full rounded-control border border-(--field-border) bg-white px-4 text-[17px] text-ink',
  'transition-[border-color,box-shadow] duration-150 outline-none placeholder:text-muted/80',
  'hover:border-(--field-border-hover) focus:border-primary focus:ring-4 focus:ring-primary/15',
  'aria-invalid:border-red-600 aria-invalid:focus:ring-red-600/15',
  'disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted',
);

/** Joins the ids of hint/error elements for aria-describedby. */
export function describedBy(...ids: unknown[]): string | undefined {
  const value = ids
    .filter((id): id is string => typeof id === 'string' && id !== '')
    .join(' ');

  return value === '' ? undefined : value;
}

export function FieldLabel({
  htmlFor,
  id,
  required,
  children,
  className,
}: {
  htmlFor?: string;
  id?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      id={id}
      className={cn('mb-2 block text-[15px] font-bold text-ink', className)}
    >
      {children}
      {required && (
        <span aria-hidden="true" className="ml-0.5 text-primary">
          *
        </span>
      )}
    </label>
  );
}

export function FieldHint({
  id,
  children,
}: {
  id?: string;
  children: ReactNode;
}) {
  return (
    <p id={id} className="mt-2 text-sm leading-5 text-muted">
      {children}
    </p>
  );
}

export function FieldError({
  id,
  children,
}: {
  id?: string;
  children: ReactNode;
}) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-2 flex items-start gap-1.5 text-sm leading-5 font-medium text-red-700"
    >
      <CircleAlert
        aria-hidden="true"
        size={16}
        strokeWidth={2}
        className="mt-0.5 shrink-0"
      />
      <span>{children}</span>
    </p>
  );
}

/** Form-level message (submit error, saved notice). */
export function FormAlert({
  tone = 'danger',
  children,
  className,
}: {
  tone?: 'danger' | 'success' | 'info';
  children: ReactNode;
  className?: string;
}) {
  const Icon = tone === 'success' ? CircleCheck : CircleAlert;

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-control px-4 py-3.5 text-[15px] leading-6',
        tone === 'danger' && 'bg-red-50 text-red-800',
        tone === 'success' && 'bg-emerald-50 text-emerald-800',
        tone === 'info' && 'bg-lavender text-primary-deep',
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        size={20}
        strokeWidth={1.75}
        className="mt-0.5 shrink-0"
      />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

type FieldProps = {
  label: ReactNode;
  error?: string | null;
  hint?: ReactNode;
  className?: string;
  /** Hides the label visually (it stays available to assistive tech). */
  labelHidden?: boolean;
};

export function TextField({
  label,
  error,
  hint,
  className,
  labelHidden,
  id,
  required,
  ...input
}: FieldProps &
  InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  return (
    <div className={className}>
      <FieldLabel
        htmlFor={inputId}
        required={required}
        className={labelHidden ? 'sr-only' : undefined}
      >
        {label}
      </FieldLabel>
      <input
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hint && hintId, error && errorId)}
        className={fieldControlClass}
        {...input}
      />
      {hint && <FieldHint id={hintId}>{hint}</FieldHint>}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

export function SelectField({
  label,
  error,
  hint,
  className,
  labelHidden,
  id,
  required,
  children,
  ...select
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = `${selectId}-error`;
  const hintId = `${selectId}-hint`;

  return (
    <div className={className}>
      <FieldLabel
        htmlFor={selectId}
        required={required}
        className={labelHidden ? 'sr-only' : undefined}
      >
        {label}
      </FieldLabel>
      <div className="relative">
        <select
          id={selectId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(hint && hintId, error && errorId)}
          className={cn(
            fieldControlClass,
            'cursor-pointer appearance-none pr-11',
          )}
          {...select}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          size={20}
          strokeWidth={1.75}
          className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted"
        />
      </div>
      {hint && <FieldHint id={hintId}>{hint}</FieldHint>}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

export function TextareaField({
  label,
  error,
  hint,
  className,
  id,
  required,
  ...textarea
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const errorId = `${textareaId}-error`;
  const hintId = `${textareaId}-hint`;

  return (
    <div className={className}>
      <FieldLabel htmlFor={textareaId} required={required}>
        {label}
      </FieldLabel>
      <textarea
        id={textareaId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hint && hintId, error && errorId)}
        className={cn(
          fieldControlClass,
          'h-auto min-h-32 resize-y py-3 leading-6',
        )}
        {...textarea}
      />
      {hint && <FieldHint id={hintId}>{hint}</FieldHint>}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

/** Native checkbox with a 44px row and a wrapped label. */
export function CheckboxField({
  label,
  error,
  className,
  id,
  ...input
}: Omit<FieldProps, 'hint' | 'labelHidden'> &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className={className}>
      <div className="flex min-h-11 items-start gap-3 py-1">
        <input
          id={inputId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-primary"
          {...input}
        />
        <label
          htmlFor={inputId}
          className="cursor-pointer text-[15px] leading-6 text-ink"
        >
          {label}
        </label>
      </div>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

/** On/off switch backed by a native checkbox (role="switch"). */
export function SwitchField({
  label,
  description,
  className,
  id,
  ...input
}: {
  label: ReactNode;
  description?: ReactNode;
  className?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role'>) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;

  return (
    <label
      htmlFor={inputId}
      className={cn(
        'flex cursor-pointer items-start justify-between gap-4 rounded-card border border-line bg-white p-4 transition-colors sm:p-5',
        'has-[:checked]:border-line-strong has-[:checked]:bg-lavender',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-vivid',
        className,
      )}
    >
      <span className="min-w-0">
        <span className="block text-[17px] font-bold text-ink">{label}</span>
        {description && (
          <span
            id={descriptionId}
            className="mt-1 block text-[15px] leading-6 text-ink/70"
          >
            {description}
          </span>
        )}
      </span>
      <input
        id={inputId}
        type="checkbox"
        role="switch"
        aria-describedby={description ? descriptionId : undefined}
        className="peer sr-only"
        {...input}
      />
      <span
        aria-hidden="true"
        className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-[#d6d6e2] transition-colors peer-checked:bg-primary after:absolute after:top-0.5 after:left-0.5 after:size-6 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5"
      />
    </label>
  );
}
