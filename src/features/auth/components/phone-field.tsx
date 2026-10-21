import { useId } from 'react';

import IntlTelInput from '@intl-tel-input/react';
import 'intl-tel-input/styles';
import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

import {
  describedBy,
  FieldError,
  FieldHint,
  FieldLabel,
  fieldControlClass,
} from './form-field';

type PhoneFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  onValidityChange?: (isValid: boolean) => void;
  label?: string;
  hint?: string;
  error?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  id?: string;
};

/** International phone input (UZ / KZ first) with a visible label. */
export default function PhoneField({
  value,
  onChange,
  onBlur,
  onValidityChange,
  label,
  hint,
  error,
  isRequired = false,
  isDisabled = false,
  id,
}: PhoneFieldProps) {
  const { t, i18n } = useTranslation();
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  return (
    <div>
      <FieldLabel htmlFor={inputId} required={isRequired}>
        {label ?? t('auth.login.phone')}
      </FieldLabel>

      {/* Reserves the 52px row: the widget only finishes rendering after hydration. */}
      <div className="min-h-13">
        <IntlTelInput
          key={i18n.language}
          value={value}
          onChangeNumber={onChange}
          onChangeValidity={onValidityChange}
          initialCountry="uz"
          countryOrder={['uz', 'kz', 'ru']}
          countryNameLocale={i18n.language}
          countryNameOverrides={{
            uz: t('auth.markets.UZ'),
            kz: t('auth.markets.KZ'),
          }}
          uiTranslations={{
            selectedCountryAriaLabel: t('phone.selected'),
            noCountrySelected: t('phone.country'),
            countryListAriaLabel: t('phone.countryList'),
            searchPlaceholder: t('phone.search'),
            clearSearchAriaLabel: t('phone.clearSearch'),
            closeCountrySelectorAriaLabel: t('phone.close'),
            searchEmptyState: t('phone.noResults'),
            searchSummaryAria: (count) => t('phone.results', { count }),
          }}
          separateDialCode
          loadUtils={() => import('intl-tel-input/utils')}
          disabled={isDisabled}
          classNames={{
            container: 'w-full',
            input: cn(fieldControlClass, 'tabular-nums'),
          }}
          numberDisplayFormat="INTERNATIONAL"
          inputProps={{
            id: inputId,
            className: cn(fieldControlClass, 'tabular-nums'),
            autoComplete: 'tel',
            required: isRequired,
            'aria-invalid': error ? true : undefined,
            'aria-describedby': describedBy(hint && hintId, error && errorId),
            onBlur,
          }}
        />
      </div>

      {hint && <FieldHint id={hintId}>{hint}</FieldHint>}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
