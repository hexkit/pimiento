interface CheckboxFieldProps {
  isCheckedByDefault: boolean;
  label: string;
  name: string;
  onChange?: (isChecked: boolean) => void;
  value?: string;
}

const CHECKED_VALUE: string = 'true';

export function CheckboxField({
  isCheckedByDefault,
  label,
  name,
  onChange,
  value = CHECKED_VALUE,
}: CheckboxFieldProps): React.JSX.Element {
  return (
    <label className="flex items-start gap-2 text-sm text-stone-800">
      <input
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
  );
}
