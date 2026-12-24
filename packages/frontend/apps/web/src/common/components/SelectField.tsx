import { useId } from 'react';

import { type SelectChoice } from '../models/SelectChoice.ts';

interface SelectFieldProps {
  choices: readonly SelectChoice[];
  defaultValue?: string;
  hint?: string;
  label: string;
  name: string;
}

export function SelectField({
  choices,
  defaultValue,
  hint,
  label,
  name,
}: SelectFieldProps): React.JSX.Element {
  const selectId: string = useId();
  const hintId: string = `${selectId}-hint`;

  return (
    <div className="space-y-1.5">
      <label
        className="block text-sm font-semibold text-stone-800"
        htmlFor={selectId}
      >
        {label}
      </label>
      <select
        aria-describedby={hint === undefined ? undefined : hintId}
        className="block w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-ink shadow-xs transition focus:border-purple-500 focus:ring-4 focus:ring-purple-200 focus:outline-none"
        defaultValue={defaultValue}
        id={selectId}
        name={name}
        required
      >
        {choices.map((choice: SelectChoice): React.JSX.Element => (
          <option key={choice.value} value={choice.value}>
            {choice.label}
          </option>
        ))}
      </select>
      {hint === undefined ? null : (
        <p className="text-xs text-stone-500" id={hintId}>
          {hint}
        </p>
      )}
    </div>
  );
}
