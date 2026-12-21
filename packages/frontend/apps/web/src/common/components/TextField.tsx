import { useId } from 'react';

interface TextFieldProps {
  autoComplete: 'current-password' | 'email' | 'new-password' | 'off';
  defaultValue?: string;
  hint?: string;
  label: string;
  maxLength?: number;
  minLength?: number;
  name: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  type: 'email' | 'password' | 'search' | 'text';
}

export function TextField({
  autoComplete,
  defaultValue,
  hint,
  label,
  maxLength,
  minLength,
  name,
  onChange,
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
        className="block w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-ink shadow-xs transition placeholder:text-stone-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-200 focus:outline-none"
        defaultValue={defaultValue}
        id={inputId}
        maxLength={maxLength}
        minLength={minLength}
        name={name}
        onChange={onChange}
        required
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
