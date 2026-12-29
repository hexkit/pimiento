import { TextField } from '../../common/components/TextField.tsx';
import { MAXIMUM_TAX_NAME_LENGTH } from '../models/taxAdministrationLimits.ts';

interface TaxNameFieldProps {
  defaultValue: string;
  hint: string;
  label: string;
  name?: string;
}

export function TaxNameField({
  defaultValue,
  hint,
  label,
  name = 'name',
}: TaxNameFieldProps): React.JSX.Element {
  return (
    <TextField
      autoComplete="off"
      defaultValue={defaultValue}
      hint={hint}
      label={label}
      maxLength={MAXIMUM_TAX_NAME_LENGTH}
      name={name}
      type="text"
    />
  );
}
