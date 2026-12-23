import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

import { ImageOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

/** The control itself, for fields that place it under the label on their own. */
export const adminControlClass =
  'block min-h-13 w-full rounded-control border border-(--field-border) bg-white px-4 py-3 text-[17px] text-ink outline-none transition-[border-color,box-shadow] duration-150 hover:border-(--field-border-hover) focus:border-primary focus:ring-4 focus:ring-primary/15 aria-invalid:border-red-600 disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted';

/** Text inputs and selects of the catalogue admin forms. */
export const adminInputClass = `mt-2 ${adminControlClass}`;

export function AdminField({
  label,
  error,
  help,
  children,
  className,
}: {
  label: ReactNode;
  error?: string;
  help?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="block text-[15px] font-bold text-ink">
        {label}
        {children}
      </label>
      {help && !error && <p className="mt-1 text-sm text-muted">{help}</p>}
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

/** Summary of validation errors at the top of a form. */
export function FormErrors({
  errors,
  title,
}: {
  errors: Record<string, string | undefined>;
  title?: string;
}) {
  const messages = Object.entries(errors).filter(
    (entry): entry is [string, string] => Boolean(entry[1]),
  );

  if (messages.length === 0) {
    return null;
  }

  return (
    <div
      role="alert"
      className="mb-5 rounded-card border border-red-200 bg-red-50 p-4 text-[15px] text-red-800"
    >
      {title && <p className="font-bold">{title}</p>}
      <ul className={cn('list-inside list-disc', title && 'mt-2')}>
        {messages.map(([field, message]) => (
          <li key={field}>{message}</li>
        ))}
      </ul>
    </div>
  );
}

/** One image with preview, replace and remove. */
export function ImagePicker({
  label,
  previous,
  file,
  onChange,
  onRemove,
  help,
  error,
  aspect = 'aspect-square',
}: {
  label: string;
  previous: string | null;
  file: File | null;
  onChange: (file: File | null) => void;
  onRemove: () => void;
  help?: string;
  error?: string;
  aspect?: string;
}) {
  const { t } = useTranslation();
  const id = useId();
  const [preview, setPreview] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      if (input.current) {
        input.current.value = '';
      }

      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  const src = preview ?? previous;

  return (
    <div>
      <div
        className={cn(
          'mb-3 flex items-center justify-center overflow-hidden rounded-card border border-dashed border-line-strong bg-lavender-soft',
          aspect,
        )}
      >
        {src ? (
          <img src={src} alt={label} className="size-full object-cover" />
        ) : (
          <ImageOff
            aria-hidden="true"
            size={32}
            strokeWidth={1.5}
            className="text-primary/40"
          />
        )}
      </div>
      <label htmlFor={id} className="block text-sm font-bold text-ink">
        {label}
      </label>
      <input
        id={id}
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="mt-1.5 block w-full text-sm text-muted file:mr-3 file:rounded-control file:border-0 file:bg-lavender-soft file:px-4 file:py-2 file:font-bold file:text-primary"
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
      />
      {help && !error && <p className="mt-1 text-sm text-muted">{help}</p>}
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
      {src && (
        <button
          type="button"
          className="mt-2 min-h-11 text-sm font-bold text-red-700 hover:underline"
          onClick={onRemove}
        >
          {t('shop.categories.removeImage')}
        </button>
      )}
    </div>
  );
}
