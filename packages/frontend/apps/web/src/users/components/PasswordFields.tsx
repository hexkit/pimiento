import { TextField } from '../../common/components/TextField.tsx';
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from '../models/passwordLength.ts';

interface PasswordFieldsProps {
  label: string;
}

export function PasswordFields({
  label,
}: PasswordFieldsProps): React.JSX.Element {
  return (
    <>
      <TextField
        autoComplete="new-password"
        hint={`${String(MIN_PASSWORD_LENGTH)} to ${String(MAX_PASSWORD_LENGTH)} characters.`}
        label={label}
        maxLength={MAX_PASSWORD_LENGTH}
        minLength={MIN_PASSWORD_LENGTH}
        name="password"
        type="password"
      />
      <TextField
        autoComplete="new-password"
        label="Repeat the password"
        maxLength={MAX_PASSWORD_LENGTH}
        minLength={MIN_PASSWORD_LENGTH}
        name="passwordConfirmation"
        type="password"
      />
    </>
  );
}
