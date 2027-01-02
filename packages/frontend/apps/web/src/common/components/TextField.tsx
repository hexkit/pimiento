import { useId } from 'react';

import { buildFieldClassName } from '../calculations/buildFieldClassName.ts';
import { type AddressAutoComplete } from '../models/AddressAutoComplete.ts';

interface TextFieldProps {
  autoComplete:
    | AddressAutoComplete
    | 'current-password'
    | 'email'
    | 'new-password'
    | 'off';
  defaultValue?: string;
  error?: string;
  hint?: string;
  inputMode?: 'decimal';
  isRequired?: boolean;
  label: string;
  max?: number;
  maxLength?: number;
  minLength?: number;
  min?: number;
  name: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  pattern?: string;
  step?: number | 'any';
  title?: string;
  type:
    | 'date'
    | 'email'
    | 'number'
    | 'password'
    | 'search'
    | 'tel'
    | 'text'
    | 'url';
}

export function TextField({
  autoComplete,
  defaultValue,
  error,
  hint,
  inputMode,
  isRequired = true,
  label,
  max,
  maxLength,
  min,
  minLength,
  name,
  onChange,
  pattern,
  step,
  title,
  type,
}: TextFieldProps): React.JSX.Element {
  const inputId: string = useId();
  const errorId: string = `${inputId}-error`;
  const hintId: string = `${inputId}-hint`;
  const descriptionIds: string[] = [
    ...(error === undefined ? [] : [errorId]),
    ...(hint === undefined ? [] : [hintId]),
  ];

  return (
    <div className="space-y-1.5">
      <label
        className="block text-sm font-semibold text-stone-800"
        htmlFor={inputId}
      >
        {label}
      </label>
      <input
        aria-describedby={
          descriptionIds.length === 0 ? undefined : descriptionIds.join(' ')
        }
        aria-invalid={error === undefined ? undefined : true}
        autoComplete={autoComplete}
        className={buildFieldClassName()}
        defaultValue={defaultValue}
        id={inputId}
        inputMode={inputMode}
        max={max}
        maxLength={maxLength}
        min={min}
        minLength={minLength}
        name={name}
        onChange={onChange}
        pattern={pattern}
        required={isRequired}
        step={step}
        title={title}
        type={type}
      />
      {error === undefined ? null : (
        <p className="text-xs font-semibold text-pepper-700" id={errorId}>
          {error}
        </p>
      )}
      {hint === undefined ? null : (
        <p className="text-xs text-stone-500" id={hintId}>
          {hint}
        </p>
      )}
    </div>
  );
}
