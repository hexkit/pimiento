import { useId } from 'react';

import { buildFieldClassName } from '../calculations/buildFieldClassName.ts';

interface TextFieldProps {
  autoComplete: 'current-password' | 'email' | 'new-password' | 'off';
  defaultValue?: string;
  hint?: string;
  isRequired?: boolean;
  label: string;
  maxLength?: number;
  minLength?: number;
  min?: number;
  name: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  step?: number | 'any';
  type: 'email' | 'number' | 'password' | 'search' | 'text' | 'url';
}

export function TextField({
  autoComplete,
  defaultValue,
  hint,
  isRequired = true,
  label,
  maxLength,
  min,
  minLength,
  name,
  onChange,
  step,
  type,
}: TextFieldProps): React.JSX.Element {
  const inputId: string = useId();
  const hintId: string = `${inputId}-hint`;

  return (
    <div className="space-y-1.5">
      <label
        className="block text-sm font-semibold text-stone-800"
        htmlFor={inputId}
      >
        {label}
      </label>
      <input
        aria-describedby={hint === undefined ? undefined : hintId}
        autoComplete={autoComplete}
        className={buildFieldClassName()}
        defaultValue={defaultValue}
        id={inputId}
        maxLength={maxLength}
        min={min}
        minLength={minLength}
        name={name}
        onChange={onChange}
        required={isRequired}
        step={step}
        type={type}
      />
      {hint === undefined ? null : (
        <p className="text-xs text-stone-500" id={hintId}>
          {hint}
        </p>
      )}
    </div>
  );
}
