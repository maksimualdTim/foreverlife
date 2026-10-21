import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
};

export function RichTextEditor({ id, label, value, onChange, error }: Props) {
  const editor = useRef<HTMLDivElement>(null);
  const selection = useRef<Range | null>(null);
  const [linkUrl, setLinkUrl] = useState<string | null>(null);
  const [linkError, setLinkError] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    if (editor.current && editor.current.innerHTML !== value) {
      editor.current.innerHTML = value;
    }
  }, [value]);

  const format = (command: string, argument?: string) => {
    editor.current?.focus();
    document.execCommand(command, false, argument);
    onChange(editor.current?.innerHTML ?? '');
  };

  const addLink = () => {
    let url: URL;
    try {
      url = new URL(linkUrl ?? '');
      if (!['https:', 'http:'].includes(url.protocol)) throw new Error();
    } catch {
      setLinkError(true);
      return;
    }
    editor.current?.focus();
    const current = window.getSelection();
    if (selection.current && current) {
      current.removeAllRanges();
      current.addRange(selection.current);
    }
    if (selection.current && !selection.current.collapsed) {
      format('createLink', url.href);
    } else {
      const anchor = document.createElement('a');
      anchor.href = url.href;
      anchor.textContent = url.href;
      format('insertHTML', anchor.outerHTML);
    }
    setLinkUrl(null);
  };

  return (
    <div>
      <label
        id={`${id}-label`}
        htmlFor={id}
        className="mb-2 block text-[15px] font-bold text-ink"
      >
        {label}
      </label>
      <div
        className={`overflow-hidden rounded-control border bg-white transition-[border-color,box-shadow] focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15 ${error ? 'border-red-600' : 'border-(--field-border)'}`}
      >
        <div
          className="flex flex-wrap gap-1 border-b border-line bg-canvas p-1.5"
          role="group"
          aria-label={t('shop.formatting')}
        >
          {(
            [
              ['bold', 'bold', 'B'],
              ['italic', 'italic', 'I'],
              ['insertUnorderedList', 'bulletList', '• ≡'],
              ['insertOrderedList', 'numberedList', '1. ≡'],
              ['removeFormat', 'clearFormat', 'Tx'],
            ] as const
          ).map(([command, key, text]) => (
            <button
              key={command}
              type="button"
              aria-label={t(`shop.${key}`)}
              title={t(`shop.${key}`)}
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-[0.625rem] px-3 text-sm font-bold text-ink transition-colors hover:bg-lavender hover:text-primary"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => format(command)}
            >
              {text}
            </button>
          ))}
          <button
            type="button"
            className="inline-flex min-h-10 items-center justify-center rounded-[0.625rem] px-3 text-sm font-bold text-primary transition-colors hover:bg-lavender"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              const current = window.getSelection();
              selection.current =
                current?.rangeCount &&
                editor.current?.contains(current.anchorNode)
                  ? current.getRangeAt(0).cloneRange()
                  : null;
              setLinkError(false);
              setLinkUrl('https://');
            }}
          >
            {t('shop.addLink')}
          </button>
        </div>
        {linkUrl !== null && (
          <div className="space-y-2 border-b border-line p-3">
            <label className="block text-sm font-bold text-ink">
              {t('shop.linkUrl')}
              <input
                autoFocus
                type="url"
                value={linkUrl}
                aria-invalid={linkError}
                onChange={(event) => {
                  setLinkUrl(event.target.value);
                  setLinkError(false);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    addLink();
                  }
                }}
                className="mt-1.5 h-11 w-full rounded-[0.625rem] border border-(--field-border) bg-white px-3 text-[15px] font-normal outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
              />
            </label>
            {linkError && (
              <p role="alert" className="text-sm text-red-700">
                {t('shop.invalidLink')}
              </p>
            )}
            <div className="flex gap-2 text-sm">
              <button
                type="button"
                onClick={addLink}
                className="inline-flex min-h-10 items-center rounded-[0.625rem] bg-primary px-4 font-bold text-white hover:bg-primary-hover"
              >
                {t('shop.addLink')}
              </button>
              <button
                type="button"
                onClick={() => setLinkUrl(null)}
                className="inline-flex min-h-10 items-center rounded-[0.625rem] px-4 font-bold text-muted hover:bg-lavender-soft hover:text-primary"
              >
                {t('shop.cancel')}
              </button>
            </div>
          </div>
        )}
        <div
          ref={editor}
          id={id}
          role="textbox"
          aria-multiline="true"
          aria-labelledby={`${id}-label`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          contentEditable
          suppressContentEditableWarning
          className="min-h-36 p-4 text-[15px] leading-6 text-ink outline-none [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-2 [&_ul]:list-disc [&_ul]:pl-5"
          onInput={() => onChange(editor.current?.innerHTML ?? '')}
          onPaste={(event) => {
            event.preventDefault();
            format('insertText', event.clipboardData.getData('text/plain'));
          }}
          onDrop={(event) => event.preventDefault()}
        />
      </div>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 text-sm font-medium text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}
