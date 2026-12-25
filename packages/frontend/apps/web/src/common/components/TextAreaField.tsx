import { useId } from 'react';

import { buildFieldClassName } from '../calculations/buildFieldClassName.ts';

interface TextAreaFieldProps {
  defaultValue: string;
  hint: string;
  label: string;
  maxLength: number;
  name: string;
}

const VISIBLE_ROW_COUNT: number = 4;

export function TextAreaField({
  defaultValue,
  hint,
  label,
  maxLength,
  name,
}: TextAreaFieldProps): React.JSX.Element {
  const textAreaId: string = useId();
  const hintId: string = `${textAreaId}-hint`;

  return (
    <div className="space-y-1.5">
      <label
        className="block text-sm font-semibold text-stone-800"
        htmlFor={textAreaId}
      >
        {label}
      </label>
      <textarea
        aria-describedby={hintId}
        className={buildFieldClassName()}
        defaultValue={defaultValue}
        id={textAreaId}
        maxLength={maxLength}
        name={name}
        rows={VISIBLE_ROW_COUNT}
      />
      <p className="text-xs text-stone-500" id={hintId}>
        {hint}
      </p>
    </div>
  );
}
