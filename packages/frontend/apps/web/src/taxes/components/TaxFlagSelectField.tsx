import { SelectField } from '../../common/components/SelectField.tsx';

interface TaxFlagSelectFieldProps {
  defaultValue: boolean;
  falseLabel: string;
  label: string;
  name: string;
  trueLabel: string;
}

export function TaxFlagSelectField({
  defaultValue,
  falseLabel,
  label,
  name,
  trueLabel,
}: TaxFlagSelectFieldProps): React.JSX.Element {
  return (
    <SelectField
      choices={[
        { label: falseLabel, value: 'false' },
        { label: trueLabel, value: 'true' },
      ]}
      defaultValue={String(defaultValue)}
      label={label}
      name={name}
    />
  );
}
