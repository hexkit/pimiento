import { useId } from 'react';

interface CheckboxFieldProps {
  hint?: string;
  isCheckedByDefault: boolean;
  label: string;
  name: string;
  onChange?: (isChecked: boolean) => void;
  value?: string;
}

const CHECKED_VALUE: string = 'true';

export function CheckboxField({
  hint,
  isCheckedByDefault,
  label,
  name,
  onChange,
  value = CHECKED_VALUE,
}: CheckboxFieldProps): React.JSX.Element {
  const hintId: string = useId();

  return (
    <div className="space-y-1">
      <label className="flex items-start gap-2 text-sm text-stone-800">
        <input
          aria-describedby={hint === undefined ? undefined : hintId}
          className="mt-0.5 size-4 shrink-0 accent-purple-700"
          defaultChecked={isCheckedByDefault}
          name={name}
          onChange={
            onChange === undefined
              ? undefined
              : (event: React.ChangeEvent<HTMLInputElement>) => {
                  onChange(event.target.checked);
                }
          }
          type="checkbox"
          value={value}
        />
        <span className="min-w-0 wrap-anywhere">{label}</span>
      </label>
      {hint === undefined ? null : (
        <p className="pl-6 text-xs text-stone-500" id={hintId}>
          {hint}
        </p>
      )}
    </div>
  );
}
