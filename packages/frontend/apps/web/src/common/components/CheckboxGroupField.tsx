import { type SelectChoice } from '../models/SelectChoice.ts';
import { CheckboxField } from './CheckboxField.tsx';

interface CheckboxGroupFieldProps {
  choices: readonly SelectChoice[];
  defaultValues: readonly string[];
  emptyText: string;
  label: string;
  name: string;
}

export function CheckboxGroupField({
  choices,
  defaultValues,
  emptyText,
  label,
  name,
}: CheckboxGroupFieldProps): React.JSX.Element {
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-semibold text-stone-800">{label}</legend>
      {choices.length === 0 ? (
        <p className="text-sm text-stone-600">{emptyText}</p>
      ) : (
        <div className="max-h-56 space-y-2 overflow-y-auto rounded-xl border border-stone-300 bg-white p-3">
          {choices.map((choice: SelectChoice): React.JSX.Element => (
            <CheckboxField
              isCheckedByDefault={defaultValues.includes(choice.value)}
              key={choice.value}
              label={choice.label}
              name={name}
              value={choice.value}
            />
          ))}
        </div>
      )}
    </fieldset>
  );
}
