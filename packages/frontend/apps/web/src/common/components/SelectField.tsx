import { useId } from 'react';

import { buildFieldClassName } from '../calculations/buildFieldClassName.ts';
import { type SelectChoice } from '../models/SelectChoice.ts';

interface SelectFieldProps {
  choices: readonly SelectChoice[];
  defaultValue?: string;
  hint?: string;
  isRequired?: boolean;
  label: string;
  name: string;
}

export function SelectField({
  choices,
  defaultValue,
  hint,
  isRequired = true,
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
        className={buildFieldClassName()}
        defaultValue={defaultValue}
        id={selectId}
        name={name}
        required={isRequired}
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
