'use client';

import { ComboBox, Input, Label, ListBox } from '@heroui/react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

import { adminControlClass } from './admin-fields';

export type ComboBoxOption = { id: string; label: string; hint?: string };

/** One field that is both the select and its search: typing filters the list. */
export function AdminComboBox({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string;
  options: ComboBoxOption[];
  /** Id of the chosen option, or an empty string. */
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const { t } = useTranslation();

  return (
    <ComboBox
      fullWidth
      isRequired
      allowsEmptyCollection
      className={className}
      defaultItems={options}
      value={value || null}
      onChange={(key) => onChange(key === null ? '' : String(key))}
    >
      <Label className="text-sm font-normal text-ink">{label}</Label>
      <ComboBox.InputGroup className="mt-1">
        <Input
          className={cn(adminControlClass, 'pr-12')}
          placeholder={t('commerce.choose')}
          onFocus={(event) => {
            // Typing replaces the chosen name instead of being appended to it.
            const input = event.currentTarget;
            window.requestAnimationFrame(() => input.select());
          }}
        />
        <ComboBox.Trigger className="w-12 pe-0" />
      </ComboBox.InputGroup>
      <ComboBox.Popover className="rounded-control">
        <ListBox<ComboBoxOption>
          renderEmptyState={() => (
            <p className="px-2.5 py-2 text-[15px] text-muted">
              {t('store.category.empty')}
            </p>
          )}
        >
          {(option) => (
            <ListBox.Item
              id={option.id}
              textValue={option.label}
              className="min-h-11 rounded-[0.625rem] text-[15px]"
            >
              <span className="min-w-0 flex-1">
                {option.label}
                {option.hint && (
                  <span className="ml-2 text-sm text-muted">{option.hint}</span>
                )}
              </span>
              <ListBox.ItemIndicator />
            </ListBox.Item>
          )}
        </ListBox>
      </ComboBox.Popover>
    </ComboBox>
  );
}
