import { useId, useState, type InputHTMLAttributes, type Ref } from 'react';

import { Eye, EyeOff } from 'lucide-react';
import { useFormContext, type FieldValues, type Path } from 'react-hook-form';

import { cn } from '@/components/ui/cn';

import {
  describedBy,
  FieldError,
  FieldHint,
  FieldLabel,
  fieldControlClass,
} from './form-field';

type PasswordInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type'
> & {
  label: string;
  error?: string;
  hint?: string;
  showPasswordLabel: string;
  hidePasswordLabel: string;
  autoComplete: 'new-password' | 'current-password';
  ref?: Ref<HTMLInputElement>;
};

/** Password input with a show/hide toggle (works with or without RHF). */
export function PasswordInput({
  label,
  error,
  hint,
  showPasswordLabel,
  hidePasswordLabel,
  id,
  required = true,
  className,
  ref,
  ...input
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  return (
    <div className={className}>
      <FieldLabel htmlFor={inputId} required={required}>
        {label}
      </FieldLabel>

      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          type={visible ? 'text' : 'password'}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(hint && hintId, error && errorId)}
          className={cn(fieldControlClass, 'pr-14')}
          {...input}
        />

        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? hidePasswordLabel : showPasswordLabel}
          aria-pressed={visible}
          aria-controls={inputId}
          className="absolute top-1/2 right-1 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-[0.625rem] text-muted transition-colors hover:bg-lavender-soft hover:text-primary"
        >
          {visible ? (
            <EyeOff aria-hidden="true" size={22} strokeWidth={1.75} />
          ) : (
            <Eye aria-hidden="true" size={22} strokeWidth={1.75} />
          )}
        </button>
      </div>

      {hint && <FieldHint id={hintId}>{hint}</FieldHint>}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

type Props<T extends FieldValues> = {
  name: Path<T>;
  label: string;
  placeholder?: string;
  showPasswordLabel: string;
  hidePasswordLabel: string;
  autoComplete: 'new-password' | 'current-password';
  minLength?: number;
  maxLength?: number;
};

/** PasswordInput bound to the surrounding react-hook-form context. */
export default function PasswordField<T extends FieldValues>({
  name,
  ...props
}: Props<T>) {
  const { register, getFieldState, formState } = useFormContext<T>();
  const { error } = getFieldState(name, formState);

  return (
    <PasswordInput
      {...register(name)}
      {...props}
      error={error?.message ? String(error.message) : undefined}
    />
  );
}
