'use client';

import { useId, useState } from 'react';

import { buildFieldClassName } from '../../common/calculations/buildFieldClassName.ts';
import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

interface ExplainedSelectFieldProps<TValue extends string> {
  choices: readonly ExplainedChoice<TValue>[];
  defaultValue: TValue;
  label: string;
  name: string;
  onChange?: (value: TValue) => void;
}

export function ExplainedSelectField<TValue extends string>({
  choices,
  defaultValue,
  label,
  name,
  onChange,
}: ExplainedSelectFieldProps<TValue>): React.JSX.Element {
  const selectId: string = useId();
  const hintId: string = `${selectId}-hint`;
  const [value, setValue] = useState<TValue>(defaultValue);

  return (
    <div className="space-y-1.5">
      <label
        className="block text-sm font-semibold text-stone-800"
        htmlFor={selectId}
      >
        {label}
      </label>
      <select
        aria-describedby={hintId}
        className={buildFieldClassName()}
        id={selectId}
        name={name}
        onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
          const nextValue: TValue = event.target.value as TValue;

          setValue(nextValue);
          onChange?.(nextValue);
        }}
        value={value}
      >
        {choices.map((choice: ExplainedChoice<TValue>): React.JSX.Element => (
          <option key={choice.value} value={choice.value}>
            {choice.label}
          </option>
        ))}
      </select>
      <p className="text-xs text-stone-500" id={hintId}>
        {
          choices.find(
            (choice: ExplainedChoice<TValue>): boolean =>
              choice.value === value,
          )?.hint
        }
      </p>
    </div>
  );
}
